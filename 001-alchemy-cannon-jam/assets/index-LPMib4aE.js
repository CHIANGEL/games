var dd=Object.defineProperty;var fd=(n,e,t)=>e in n?dd(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var V=(n,e,t)=>fd(n,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();const pd={tap:[10],slide:[10],spawn:[8],warn:[14,35,14],charge:[12,22,14],merge:[12,18,16],hit:[16],combo:[18,20,26],ice_melt:[14,18,12],unlock:[16,20,24],win:[25,45,55],fail:[40,30,40]},fc={tap:0,slide:0,spawn:0,warn:0,hit:1,combo:1,charge:2,merge:2,ice_melt:2,unlock:3,win:4,fail:4},md=70,gd=95,_d=1200,vd=200;class Md{constructor(){V(this,"enabled",!0);V(this,"autoSuspended",!1);V(this,"nextPulseMs",0);V(this,"nextImpactMs",0);V(this,"comboAccentTick",0);V(this,"lastComboImpactMs",-1/0);V(this,"log",[]);V(this,"next",0)}trigger(e,t){(e==="hit"||e==="combo")&&t!==void 0&&(e=t>=4?"combo":"hit"),this.triggerBatch([e])}triggerBatch(e){if(!e.length)return;let t=0;for(let s=1;s<e.length;s++)fc[e[s]]>fc[e[t]]&&(t=s);const i=performance.now();e.forEach((s,r)=>{let a=s;const c=a==="hit"||a==="combo",o=a==="win"||a==="fail";let l;this.autoSuspended?l="suspended":this.enabled?r!==t?l="batch":!o&&i<this.nextPulseMs?l="cooldown":c&&i<this.nextImpactMs&&(l="impact_interval"):l="disabled",o||s==="hit"?this.resetCombo():s==="combo"&&!this.autoSuspended&&this.enabled&&(i-this.lastComboImpactMs>_d&&(this.comboAccentTick=0),this.lastComboImpactMs=i,l||(this.comboAccentTick%4!==0&&(a="hit"),this.comboAccentTick++));const u=pd[a];if(!l){const d=u.reduce((f,m)=>f+m,0);this.nextPulseMs=i+Math.max(md,d),c&&(this.nextImpactMs=i+gd)}let h=!1;try{h=typeof navigator<"u"&&typeof navigator.vibrate=="function",h&&!l&&navigator.vibrate(u)}catch{h=!1}this.log[this.next]={timeMs:i,event:a,pattern:u,supported:h,enabled:this.enabled,suspended:this.autoSuspended,throttled:!!l,reason:l},this.next=(this.next+1)%vd})}stopMotor(){try{navigator.vibrate?.(0)}catch{}}resetCombo(){this.comboAccentTick=0,this.lastComboImpactMs=-1/0}setAutoSuspended(e){this.autoSuspended!==e&&(this.autoSuspended=e,e&&(this.resetCombo(),this.nextPulseMs=this.nextImpactMs=0,this.stopMotor()))}setEnabled(e){this.enabled!==e&&(this.enabled=e,!e&&!this.autoSuspended&&this.stopMotor())}isEnabled(){return this.enabled}toggle(){return this.setEnabled(!this.enabled),this.enabled}getLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e,pattern:[...e.pattern]}))}clearLog(){this.next=this.log.length=0}}const Ta=.72,Sd=300,Ad=55,gi=[523.25,587.33,659.26,783.99,880,1046.5,1174.66,1318.51,1567.98,1760];function wa(n){const e=Math.max(1,Math.floor(n));if(e<=10)return gi[e-1];if(e<=20)return gi[1+(e-8)%6];const t=e-21;return gi[1+(t%4+Math.floor(t/4))%6]}class xd{constructor(){V(this,"ctx",null);V(this,"master");V(this,"whiteNoise");V(this,"active",new Set);V(this,"userMuted",!1);V(this,"autoMuted",!1);V(this,"resumeFailed",!1);V(this,"log",[]);V(this,"next",0);V(this,"lastPlayMs",{slide:-1/0,cannon_shot:-1/0,voxel_shatter:-1/0,block_spawn:-1/0,cannon_merge:-1/0});V(this,"release",e=>{const t=e.target;t.disconnect(),this.active.delete(t)})}getAudioLog(){return this.log.slice(this.next).concat(this.log.slice(0,this.next)).map(e=>({...e}))}clearAudioLog(){this.next=this.log.length=0}isUnlocked(){return this.ctx?.state==="running"&&!this.resumeFailed}level(e,t,i,s=0,r){const a=performance.now(),c=this.isMuted();if(e==="slide"||e==="cannon_shot"||e==="voxel_shatter"||!c&&(e==="block_spawn"||e==="cannon_merge")){const l=e==="block_spawn"?60:e==="cannon_merge"?80:Ad;if(a-this.lastPlayMs[e]<l)return 0;this.lastPlayMs[e]=a}const o=!this.ctx||this.ctx.state==="closed"||c||this.resumeFailed?0:i;return this.log[this.next]={timeMs:a,sound:e,freqHz:t,combo:s,gain:o*Ta,muted:c,...r},this.next=(this.next+1)%Sd,o}unlock(){if(!this.ctx||this.ctx.state==="closed"){this.cancelSources(),this.resumeFailed=!1;try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e;this.ctx=t,this.master=t.createGain(),this.master.gain.value=this.isMuted()?0:Ta;const i=t.createDynamicsCompressor();i.threshold.value=-15,i.knee.value=10,i.ratio.value=8,i.attack.value=.002,i.release.value=.12,this.master.connect(i),i.connect(t.destination),this.whiteNoise=t.createBuffer(1,t.sampleRate,t.sampleRate);const s=this.whiteNoise.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=Math.random()*2-1}catch{this.ctx?.close?.().catch(()=>{}),this.ctx=null;return}}(this.ctx.state!=="running"||this.resumeFailed||this.isMuted())&&this.syncMute()}setUserMuted(e){this.userMuted!==e&&(this.userMuted=e,this.syncMute())}toggleMute(){return this.setUserMuted(!this.userMuted),this.userMuted}isMuted(){return this.userMuted||this.autoMuted}setAutoMuted(e){this.autoMuted!==e&&(this.autoMuted=e,this.syncMute())}cancelSources(){for(const e of this.active)e.stop(),e.disconnect();this.active.clear()}async syncMute(){const e=this.ctx;if(e)try{this.isMuted()?(this.master.gain.value=0,this.cancelSources(),await e.suspend()):(this.resumeFailed=!1,this.master.gain.value=Ta,await e.resume())}catch{this.ctx===e&&e.state!=="running"&&(this.resumeFailed=!0,this.cancelSources())}}schedule(e,t,i){e.onended=this.release,e.start(t),e.stop(i),this.active.add(e)}envelope(e,t,i,s,r,a=0){const c=e.createGain(),o=t+r;return c.gain.setValueAtTime(0,t),c.gain.linearRampToValueAtTime(s,o),a>0&&c.gain.linearRampToValueAtTime(s*.78,o+a),c.gain.exponentialRampToValueAtTime(1e-4,t+i),c.connect(this.master),c}tone(e,t,i,s={}){const r=this.ctx;if(!r||!i)return;const a=r.currentTime+(s.delay??0),c=a+t,o=r.createOscillator();o.type=s.wave??"sine",o.frequency.setValueAtTime(e,a),s.bendHz&&o.frequency.exponentialRampToValueAtTime(s.bendHz,a+t*.24),s.endHz&&o.frequency.exponentialRampToValueAtTime(s.endHz,c),o.connect(this.envelope(r,a,t,i,s.attack??.004,s.hold)),this.schedule(o,a,c)}noise(e,t,i,s,r=0,a=!1){const c=this.ctx;if(!c||!s)return;const o=c.currentTime+r,l=c.createBufferSource();l.buffer=this.whiteNoise,l.loop=!0,l.playbackRate.value=.9+Math.random()*.2;const u=c.createBiquadFilter();u.type="bandpass",u.Q.value=a?.8:1.35,u.frequency.setValueAtTime(e,o),u.frequency.exponentialRampToValueAtTime(t,o+i),l.connect(u),u.connect(this.envelope(c,o,i,s,a?i*.1:.002,a?i*.65:0)),this.schedule(l,o,o+i)}mallet(e,t,i=0,s=.26,r=e){this.tone(e,s,t*.86,{delay:i,endHz:r,hold:.018});const a=e*4.01<=2350?e*4.01:e*2<=2350?e*2:e;this.tone(a,.062,t*.14,{delay:i,attack:.002})}bell(e,t,i){this.tone(e,.48,t*.82,{delay:i,attack:.008,hold:.025}),this.tone(e*2.01,.19,t*.18,{delay:i})}bubble(e,t,i=0){this.tone(e,.105,t,{bendHz:e*1.92,endHz:e*2.1,delay:i,hold:.009})}playPop(e=1){const t=wa(e)*.5,i=this.level("pop",t,.19,e);this.bubble(t,i)}playSlide(){const e=this.level("slide",330,.26);e&&(this.noise(1450,580,.15,e*.29),this.tone(330,.14,e*.32,{wave:"triangle",endHz:196,attack:.012}),this.bubble(245,e*.39,.064))}playBlockSpawn(e=3){const t=300-6*(Math.max(1,Math.min(6,e))-3),i=this.level("block_spawn",t,.18,0,{count:e});i&&(this.noise(950,360,.022,i*.14),this.tone(t,.07,i*.68,{bendHz:440,endHz:460,attack:.002,hold:.013}),this.tone(460,.042,i*.18,{wave:"triangle",delay:.026,attack:.002}))}playCannonMerge(e=3){const t=this.level("cannon_merge",560,.24,0,{count:e,accentHz:880});t&&(this.tone(560,.11,t*.73,{bendHz:875,endHz:880,attack:.003,hold:.023}),this.tone(1120,.095,t*.27,{bendHz:1760,delay:.015,hold:.012}))}playSandPour(e=.32){const t=this.level("sand_pour",gi[0],.22);if(!t)return;const i=Number.isFinite(e)?Math.max(.05,e):.32;this.noise(1120,4100,i,t*.36,0,!0);const s=Math.min(8,Math.max(2,Math.round(i*15)));for(let r=0;r<s;r++){const a=i*r/s,c=gi[r];this.mallet(c,t*.36,a,.17),this.bubble(c*.5,t*.28,a+.015)}}playCannonReady(){const e=this.level("cannon_ready",659.26,.27);this.tone(659.26,.14,e*.45,{bendHz:988,endHz:1174.66,hold:.029}),this.mallet(1046.5,e*.55,.069)}playCannonShot(e=1){const t=wa(e),i=e<=10?0:e<=20?1:e<=30?2:Math.floor((e-1)/10)%3,s=i===0?"marimba":i===1?"bell":"chime",r=s==="chime"||s==="bell"&&e%4===0,a=s==="chime"?e%2===0:e%8===0,c=r?t*(a?2:1.5):void 0,o=this.level("cannon_shot",t,t>1100?.205:.24,e,{timbre:s,accentHz:c});if(!o)return;if(s==="marimba"){this.mallet(t,o*.62,.009,.21),this.bubble(t*.38,o*.38);return}const l=s==="chime";this.bubble(t*.38,o*.19),this.tone(t,l?.245:.32,o*(r?.46:.64),{attack:.002,hold:.012}),this.tone(t*(l?1.5:2),.105,o*.17,{attack:.002}),c&&this.tone(c,.19,o*.18,{delay:.035,hold:.01})}playVoxelShatter(e=1){const t=wa(e),i=t<1050?t*2:t,s=this.level("voxel_shatter",i,.125,e);s&&(this.noise(3700,1650,.057,s*.46),this.tone(i,.135,s*.38,{delay:.017}),this.tone(i*(i*1.5<=2350?1.5:.75),.105,s*.16,{delay:.041}))}playIceBlocked(){const e=this.level("ice_blocked",1174.66,.17);this.noise(4100,2e3,.051,e*.24),this.tone(1174.66,.125,e*.54,{attack:.002,endHz:1046.5}),this.tone(2093,.08,e*.22,{delay:.012})}playIceMelt(e=1){const t=this.level("ice_melt",1318.51,.18,0,{count:e});if(!t)return;this.noise(5100,2100,.18,t*.3);const i=[1318.51,1567.98,1760,2093,2349.32],s=Math.min(e+1,i.length);for(let r=0;r<s;r++)this.tone(i[r],.18,t*.7/s,{delay:.038*r,attack:.002,hold:.012})}playKeyUnlock(e=0){const t=this.level("gate_unlock",783.99,.24,0,{delaySec:e});this.bell(783.99,t*.48,e),this.bell(1046.5,t*.5,e+.085),this.bell(1567.98,t*.48,e+.18)}playSlotWarn(){const e=this.level("slot_warn",392,.15);this.tone(392,.22,e,{wave:"triangle",bendHz:523.25,endHz:293.66,hold:.055}),this.tone(330,.26,e*.85,{wave:"triangle",delay:.158,bendHz:440,endHz:261.63,hold:.065})}playToolUse(){const e=this.level("tool_use",587.33,.25);this.bell(587.33,e*.53,0),this.bell(880,e*.29,.052),this.bell(1174.66,e*.18,.096)}playWin(){const e=this.level("win",gi[0],.31);[0,2,3,4,5,7].forEach((t,i)=>{const s=i*.084+(i===5?.065:0);this.mallet(gi[t],e*.57,s,i===5?.52:.34),i%2&&this.bell(gi[t]*2,e*.22,s+.012)}),this.mallet(523.25,e*.34,.485,.5)}playLose(){const e=this.level("lose",523.25,.21);this.mallet(523.25,e,0,.38,392),this.mallet(392,e*.9,.15,.4,330),this.mallet(330,e*.78,.32,.54,261.63)}}function Vi(n,e){if(e.iceCount>0||e.draining)return[];const{rows:t,cols:i}=n,s=new Uint8Array(t*i);for(const o of n.blocks)if(!(o.id===e.id||o.draining))for(const{dr:l,dc:u}of o.cells)s[(o.r+l)*i+o.c+u]=1;const r=new Uint8Array(t*i),a=[{r:e.r,c:e.c,distance:0}];r[e.r*i+e.c]=1;function c(o,l,u){if(!(o<0||l<0||o>=t||l>=i||r[o*i+l])){r[o*i+l]=1;for(const{dr:h,dc:d}of e.cells){const f=o+h,m=l+d;if(f<0||f>=t||m<0||m>=i||s[f*i+m])return}a.push({r:o,c:l,previous:u,distance:u.distance+1})}}for(let o=0;o<a.length;o++){const l=a[o];e.axisLock!=="horizontal"&&(c(l.r-1,l.c,l),c(l.r+1,l.c,l)),e.axisLock!=="vertical"&&(c(l.r,l.c-1,l),c(l.r,l.c+1,l))}return a}function Ss(n,e,t,i,s){let r=1/0,a=1/0,c=-1/0,o=-1/0;for(const{dr:l,dc:u}of e.cells)r=Math.min(r,t+l),c=Math.max(c,t+l),a=Math.min(a,i+u),o=Math.max(o,i+u);if(r<0||a<0||c>=n.rows||o>=n.cols)return null;for(const l of n.gates){if(l.locked||l.color!==e.color||s!==void 0&&l.id!==s)continue;const{side:u,start:h,span:d}=l;if(u==="top"||u==="bottom"){if((u==="top"?r===0:c===n.rows-1)&&a>=h&&o<h+d)return l}else if((u==="left"?a===0:o===n.cols-1)&&r>=h&&c<h+d)return l}return null}function zu(n){const e=[];for(let t=n;t;t=t.previous)e.push({r:t.r,c:t.c});return e.reverse()}function Hu(n,e,t,i){const s=Vi(n,e).find(r=>r.r===t&&r.c===i);return s?zu(s):null}function $s(n,e,t){for(const i of Vi(n,e)){const s=Ss(n,e,i.r,i.c,t);if(s)return{gateId:s.id,targetR:i.r,targetC:i.c,path:zu(i)}}return null}function pl(n){const e=[];for(const t of n.blocks){const i=$s(n,t);i&&e.push({blockId:t.id,...i})}return e}function yd(n,e){const t=new Set(pl(n).map(r=>r.blockId));let i=-1/0,s=null;for(const r of Vi(n,e)){if(r.distance<1||r.distance>2)continue;const a={...e,r:r.r,c:r.c},c={...n,blocks:n.blocks.map(l=>l===e?a:l)};let o=-r.distance;for(const l of c.blocks){if(l===a||t.has(l.id))continue;const u=Vi(c,l);o+=u.length/(n.rows*n.cols),u.some(h=>Ss(c,l,h.r,h.c))&&(o+=n.exposedColorCounts[l.color]?20:10)}o>i&&(i=o,s={r:r.r,c:r.c})}return s}function Vu(n){const e=n.blocks.slice(),t={...n,blocks:e};let i=0;for(;e.length;){const s=e.findIndex(r=>{if(r.iceCount>i)return!1;const a=r.iceCount?{...r,iceCount:0}:r;return Vi(t,a).some(c=>Ss(t,a,c.r,c.c))});if(s<0)return!1;e[s].hasKey&&(t.gates=t.gates.map(r=>({...r,locked:!1}))),e.splice(s,1),i++}return!0}function Ed(n,e){const{rows:t,cols:i,blocks:s,spawnQueue:r}=n,a=i+2,c=new Uint8Array((t+2)*a).fill(1);for(let o=1;o<=t;o++)c.fill(0,o*a+1,o*a+1+i);for(const o of s)for(const{dr:l,dc:u}of o.cells)c[(o.r+l+1)*a+o.c+u+1]=1;for(let o=0;o<Math.min(r.length,3);o++){const l=r[o],u=1+Math.max(...l.cells.map(f=>f.dr)),h=1+Math.max(...l.cells.map(f=>f.dc)),d=[];for(let f=0;f<=t-u;f++)e:for(let m=0;m<=i-h;m++){let v=0;for(const{dr:p,dc:_}of l.cells){const M=f+p,E=m+_,y=(M+1)*a+E+1;if(c[y])continue e;const R=e.side==="top"?M:e.side==="bottom"?t-1-M:e.side==="left"?E:i-1-E;v+=R+c[y-1]+c[y+1]+c[y-a]+c[y+a]}d.push({r:f,c:m,score:v})}d.sort((f,m)=>m.score-f.score);for(const{r:f,c:m}of d){const v={...l,r:f,c:m};if(Vu({...n,blocks:[...s,v]}))return{index:o,block:v}}}return null}function bd(n){const e=n.map(s=>s.gx),t=n.map(s=>s.gy),i=n.map(s=>s.gz);return{minX:Math.min(...e),maxX:Math.max(...e),minY:Math.min(...t),maxY:Math.max(...t),minZ:Math.min(...i),maxZ:Math.max(...i)}}const Ca=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],Wu=31,pc=16,vr=Math.cos(52*Math.PI/180),Rd=Math.tan(52*Math.PI/180),Gn=1e-9;function Yr(n){const e=-Math.sin(n),t=Math.cos(n),i=(t>=vr-Gn?1:-t>=vr-Gn?2:0)|(e>=vr-Gn?4:-e>=vr-Gn?8:0);return{x:e,z:t,faces:i}}class ml{constructor(e,t){V(this,"cx");V(this,"cz");V(this,"neighbors");V(this,"index");V(this,"width");V(this,"depth");this.bounds=t;const{minX:i,maxX:s,minY:r,maxY:a,minZ:c,maxZ:o}=t;this.cx=(i+s)/2,this.cz=(c+o)/2,this.width=s-i+1,this.depth=o-c+1,this.index=new Int32Array(this.width*this.depth*(a-r+1)).fill(-1),this.neighbors=new Int32Array(e.length*6),e.forEach(({gx:l,gy:u,gz:h},d)=>{this.index[this.offset(l,u,h)]=d}),e.forEach(({gx:l,gy:u,gz:h},d)=>{for(let f=0;f<6;f++){const[m,v,p]=Ca[f];this.neighbors[d*6+f]=this.at(l+m,u+v,h+p)}})}offset(e,t,i){const s=this.bounds;return((t-s.minY)*this.depth+i-s.minZ)*this.width+e-s.minX}at(e,t,i){const s=this.bounds;return e<s.minX||e>s.maxX||i<s.minZ||i>s.maxZ||t<s.minY||t>s.maxY?-1:this.index[this.offset(e,t,i)]}shellDepths(){const e=new Int16Array(this.neighbors.length/6).fill(-1),t=[];for(let i=0;i<e.length;i++)for(let s=0;s<5;s++)if(this.neighbors[i*6+s]<0){e[i]=0,t.push(i);break}for(let i=0;i<t.length;i++){const s=t[i];for(let r=0;r<6;r++){const a=this.neighbors[s*6+r];a<0||e[a]!==-1||(e[a]=e[s]+1,t.push(a))}}return e}clearRay(e,t,i,s){const[r,,a]=Ca[t],c=Math.sign(i.x),o=Math.sign(i.z),l=Math.abs(i.x)<Gn?1/0:1/Math.abs(i.x),u=Math.abs(i.z)<Gn?1/0:1/Math.abs(i.z);let h=r?l:l/2,d=a?u:u/2,f=e.gx+r,m=e.gz+a;const v=this.bounds;for(;f>=v.minX&&f<=v.maxX&&m>=v.minZ&&m<=v.maxZ;){if(s[this.index[this.offset(f,e.gy,m)]]?.alive)return!1;const p=Math.min(h,d)+Gn;h<=p&&(f+=c,h+=l),d<=p&&(m+=o,d+=u)}return!0}clearTop(e,t){for(let i=e.gy+2;i<=this.bounds.maxY;i++)if(t[this.at(e.gx,i,e.gz)]?.alive)return!1;return!0}openWedge(e,t,i,s){const[r,,a]=Ca[t],c=this.bounds;let o=0;e:for(;o<Rd;)for(let l=1;;l++){const u=Math.floor((l-1)*o+.5+Gn),h=Math.floor(l*o+.5+Gn);for(let d=u;d<=h;d++){const f=e.gx+r*l+i*a*d,m=e.gz+a*l-i*r*d;if(f<c.minX||f>c.maxX||m<c.minZ||m>c.maxZ)return!0;if(s[this.index[this.offset(f,e.gy,m)]]?.alive){if(l===1)return!1;o=(d+.5)/(l-1);continue e}}}return!1}hasOpening(e,t,i){if(t&pc&&this.clearTop(e,i))return!0;for(let s=0;s<4;s++)if(t&1<<s&&(this.openWedge(e,s,1,i)||this.openWedge(e,s,-1,i)))return!0;return!1}isFrontFacing(e,t,i,s){const r=t&i.faces;if(r){for(let a=0;a<4;a++)if(r&1<<a&&this.clearRay(e,a,i,s))return!0}return!(t&pc)||(e.gx-this.cx)*i.x+(e.gz-this.cz)*i.z<-Gn?!1:this.clearTop(e,s)}}const Fa=.32,mc=.085,Td={top:{dr:-1,dc:0},bottom:{dr:1,dc:0},left:{dr:0,dc:-1},right:{dr:0,dc:1}},ui=1e-9,wd=3.5,Cd=["red","green","blue","amber","purple"];function Cs(n,e){const t=n.cannons.findIndex(i=>i?.color===e);return t>=0?t:n.cannons.indexOf(null)}function ds(n){return n.reduce((e,t)=>e+t.cells.length,0)}function Js(n){return{...n,cells:n.cells.map(e=>({...e}))}}function Zr(){return{red:0,green:0,blue:0,amber:0,purple:0}}const Pa=Math.PI*2;function Fd(n){const e=n%Pa;return e<0?(e+Pa)%Pa:e||0}function Xu(n,e=!1,t=!1){return{...n,blocks:e?n.blocks.map(Js):n.blocks.map(i=>({...i})),spawnQueue:e?n.spawnQueue.map(Js):n.spawnQueue.slice(),gates:n.gates.map(i=>({...i})),cannons:n.cannons.map(i=>i&&{...i}),golemVoxels:t?n.golemVoxels.slice():n.golemVoxels.map(i=>({...i})),bounds3d:{...n.bounds3d},exposedColorCounts:{...n.exposedColorCounts},frontFacingColorCounts:{...n.frontFacingColorCounts},tools:{...n.tools},hintMove:n.hintMove&&{...n.hintMove}}}class rr{constructor(e,t,i){V(this,"state");V(this,"grid");V(this,"masks");V(this,"occluded");V(this,"facing");V(this,"shattered");V(this,"exposedIndices");V(this,"warned",!1);this.events=t,this.state=e;const s=e.golemVoxels;if(this.facing=new Uint8Array(s.length),i){this.grid=i.grid,this.shattered=i.shattered,this.warned=i.warned,this.masks=i.masks.slice(),this.occluded=new Set(i.occluded);const{red:r,green:a,blue:c,amber:o,purple:l}=i.exposedIndices;this.exposedIndices={red:r.slice(),green:a.slice(),blue:c.slice(),amber:o.slice(),purple:l.slice()},this.facing.set(i.facing);return}this.grid=new ml(s,e.bounds3d),this.shattered=s.map(r=>({...r,alive:!1,hp:0})),this.masks=new Uint8Array(s.length),this.occluded=new Set,this.exposedIndices={red:[],blue:[],green:[],amber:[],purple:[]},e.exposedColorCounts=Zr();for(let r=0;r<s.length;r++){if(!s[r].alive)continue;let a=Wu;for(let c=0;c<5;c++)s[this.grid.neighbors[r*6+c]]?.alive&&(a&=~(1<<c));this.masks[r]=a,a&&this.expose(r)}this.refreshFacing()}static start(e,t,i){const{level:s,name:r,rows:a,cols:c,maxSlots:o,blocks:l,spawnQueue:u,gates:h,golemVoxels:d,tools:f}=e;return new rr({sculptureTheme:e.sculptureTheme,bounds3d:{...e.bounds3d},fireInterval:e.fireInterval,turntableAngle:0,autoRotate:!0,autoRotateSpeed:Math.PI/9,autoRotateResumeIn:0,frontFacingColorCounts:Zr(),needsRotate:!1,level:s,maxLevels:t,levelName:r,status:"playing",score:0,moves:0,combo:0,elapsedSec:0,rows:a,cols:c,maxSlots:o,initialBlockCount:l.length,hintsUsed:0,undosUsed:0,meltsUsed:0,maxCombo:0,idleSinceHitSec:0,efficiencyBonus:0,starsEarned:0,blocks:l.map(Js),spawnQueue:u.map(Js),initialTotalCells:ds(l)+ds(u),totalSpawnedCount:0,gates:h.map(m=>({...m})),cannons:Array(o).fill(null),golemVoxels:d.map(m=>({...m,alive:!0,hp:1})),totalVoxels:d.length,remainingVoxels:d.length,exposedColorCounts:Zr(),tools:{...f},hintMove:null,tutorialActive:!!e.tutorialHint,canUndo:!1},i)}fork(e){return new rr(Xu(this.state,!1,!0),e,this)}exposureOrderKey(){const{red:e,green:t,blue:i,amber:s,purple:r}=this.exposedIndices;return[e,t,i,s,r,[...this.occluded]].join("/")}expose(e){const t=this.state.golemVoxels;if(!this.grid.hasOpening(t[e],this.masks[e],t)){this.occluded.add(e);return}this.occluded.delete(e);const i=t[e].color;this.exposedIndices[i].push(e),this.state.exposedColorCounts[i]++}exposed(){return this.state.golemVoxels.filter((e,t)=>this.masks[t]&&!this.occluded.has(t))}getTargetableVoxels(e,t){if(!Number.isFinite(e))return[];const i=Yr(e),s=this.state.golemVoxels;return s.filter((r,a)=>this.masks[a]&&!this.occluded.has(a)&&(!t||t===r.color)&&this.grid.isFrontFacing(r,this.masks[a],i,s))}setTurntableAngle(e,t=0){if(!Number.isFinite(e))return;const i=this.state;i.turntableAngle=Fd(e),Number.isFinite(t)&&(i.autoRotateResumeIn=Math.max(i.autoRotateResumeIn,t)),this.refreshFacing()}refreshFacing(){const e=this.state,t=e.golemVoxels,i=Yr(e.turntableAngle),s=e.frontFacingColorCounts;s.red=s.green=s.blue=s.amber=s.purple=0;for(let r=0;r<t.length;r++){const a=this.masks[r],c=a&&!this.occluded.has(r)&&this.grid.isFrontFacing(t[r],a,i,t);this.facing[r]=c?1:0,c&&s[t[r].color]++}e.needsRotate=!1;for(const r of e.cannons)!r||r.state==="charging"||(r.state=s[r.color]?"firing":"waiting",r.state==="waiting"&&e.exposedColorCounts[r.color]&&(e.needsRotate=!0))}move({blockId:e,targetR:t,targetC:i,gateId:s,path:r,viaDrag:a,distance:c}){const o=this.state,l=o.blocks.findIndex(E=>E.id===e),u=o.blocks[l],{color:h,r:d,c:f,ammo:m}=u,v=s?Cs(o,h):-1;if(s&&v<0)throw new Error("Cannot load a full rail");(this.events||c===void 0)&&(r??(r=Hu(o,u,t,i)),c=Math.max(0,r.length-1));const p=a&&c===0?0:Math.min(.29,Math.max(.15,c*.048));if(o.moves++,o.tutorialActive=!1,o.hintMove=null,(d!==t||f!==i)&&(this.events&&r&&this.events.push({type:"block_moved",blockId:e,fromR:d,fromC:f,toR:t,toC:i,path:r,slideSec:p}),u.r=t,u.c=i),!s)return;const _=o.cannons[v],M=o.gates.find(E=>E.id===s);if(o.blocks.splice(l,1),_?(_.ammo+=m,_.maxAmmo+=m):o.cannons[v]={id:"cannon-"+e,slotIndex:v,color:h,ammo:m,maxAmmo:m,fireCooldown:0,state:"charging",chargeProgress:0,sourceGateId:s,lastTargetVoxelId:null,chargeDuration:Math.max(Fa,p+mc)},this.events&&r){const E=M.side;this.events.push({type:"sand_drain",merged:!!_,blockId:e,gateId:s,color:h,slotIndex:v,cells:u.cells.map(({dr:y,dc:R})=>({r:t+y,c:i+R})),cellsLocal:u.cells.map(y=>({...y})),ammo:m,hasKey:u.hasKey,axisLock:u.axisLock,path:r,exitSide:E,exitVector:{...Td[E]},slideSec:p,suctionSec:mc})}for(const E of o.blocks)E.iceCount<=0||(E.iceCount--,this.events?.push({type:"ice_melt",blockId:E.id,remainingIce:E.iceCount}));if(u.hasKey)for(const E of o.gates)E.locked&&(E.locked=!1,this.events?.push({type:"gate_unlock",gateId:E.id}));this.replenish(M)}replenish(e){const t=this.state;let i=ds(t.blocks);for(let s=0;s<3&&t.spawnQueue.length&&i<t.rows*t.cols*.78;s++){const r=Ed(t,e);if(!r)break;const{index:a,block:c}=r;if(t.spawnQueue.splice(a,1),t.blocks.push(c),t.totalSpawnedCount++,i+=c.cells.length,this.events){const{id:o,color:l,r:u,c:h,cells:d,ammo:f,hasKey:m,iceCount:v,axisLock:p}=Js(c);this.events.push({type:"block_spawned",blockId:o,color:l,r:u,c:h,cells:d,ammo:f,hasKey:m,iceCount:v,axisLock:p,queueRemainingBlocks:t.spawnQueue.length,queueRemainingCells:ds(t.spawnQueue)})}}}aim(e,t){const i=this.state,s=Yr(i.turntableAngle),r=(e.slotIndex-(i.maxSlots-1)/2)*2;let a=-1,c=-1/0,o=1/0,l=-1/0;for(let u=0;u<t.length;u++){const h=t[u];if(!this.facing[h])continue;const d=i.golemVoxels[h],f=d.gx-this.grid.cx,m=d.gz-this.grid.cz,v=f*s.x+m*s.z,p=Math.abs(f*s.z-m*s.x-r);(v>c+ui||Math.abs(v-c)<=ui&&(p<o-ui||Math.abs(p-o)<=ui&&d.gy>l))&&(a=u,c=v,o=p,l=d.gy)}return a}shoot(e,t){const i=this.state,{color:s,slotIndex:r}=e,a=i.golemVoxels,c=this.exposedIndices[s],o=t?c.length-1:this.aim(e,c),l=c[o];c[o]=c[c.length-1],c.pop();const u=a[l];a[l]=this.shattered[l],this.masks[l]=0,i.remainingVoxels--,i.exposedColorCounts[s]--;for(let d=0;d<6;d++){if(d===4)continue;const f=this.grid.neighbors[l*6+d];if(f<0||!a[f].alive)continue;const m=!this.masks[f];this.masks[f]|=1<<(d^1),m&&this.expose(f)}for(const d of this.occluded){const f=a[d];(f.gy===u.gy||f.gx===u.gx&&f.gz===u.gz)&&this.expose(d)}e.lastTargetVoxelId=u.id,e.fireCooldown=i.fireInterval,i.idleSinceHitSec=0,i.maxCombo=Math.max(i.maxCombo,++i.combo);const h=10+Math.min(20,i.combo);if(i.score+=h,this.events){const{id:d,gx:f,gy:m,gz:v}=u;this.events.push({type:"cannon_fire",slotIndex:r,color:s,voxelId:d,gx:f,gy:m,gz:v,combo:i.combo},{type:"voxel_shatter",voxelId:d,color:s,gx:f,gy:m,gz:v,damagePopup:h})}--e.ammo===0&&(i.cannons[r]=null,this.events?.push({type:"cannon_empty",slotIndex:r,color:s})),t||this.refreshFacing()}win(){const e=this.state,t=e.initialBlockCount+e.totalSpawnedCount+2,i=e.hintsUsed+e.undosUsed;e.status="won",e.starsEarned=i===0&&e.moves<=t?3:i<=1||e.moves<=t+2?2:1,e.efficiencyBonus=(e.hintsUsed?0:150)+(e.undosUsed?0:100)+50*Math.max(0,t-e.moves),e.score+=e.efficiencyBonus,this.events?.push({type:"level_won",level:e.level,score:e.score})}advance(e){this.step(e),e===void 0&&this.refreshFacing()}settleForSearch(){this.step()}step(e){const t=this.state,i=e===void 0,s=i?t.exposedColorCounts:t.frontFacingColorCounts;let r=e??1/0;for(;t.status==="playing";){for(const u of t.cannons)u?.state==="charging"&&u.chargeProgress>=1-ui&&(u.chargeProgress=1,u.state="waiting",this.events?.push({type:"cannon_charged",slotIndex:u.slotIndex,color:u.color}));let a=!1;for(const u of t.cannons)!u||u.state==="charging"||s[u.color]&&u.fireCooldown<=ui&&(this.shoot(u,i),a=!0);if(!t.remainingVoxels){this.win();break}if(a)continue;let c=1/0,o=0;t.needsRotate=!1;for(const u of t.cannons)u&&(u.state==="charging"?c=Math.min(c,(1-u.chargeProgress)*(u.chargeDuration??Fa)):s[u.color]?(u.state="firing",c=Math.min(c,u.fireCooldown)):(u.state="waiting",t.exposedColorCounts[u.color]?t.needsRotate=!0:o++));if(o===t.maxSlots){t.status="lost",this.events?.push({type:"level_lost",level:t.level});break}if(o===t.maxSlots-1&&!this.warned&&this.events?.push({type:"slot_jam_warn",occupiedSlots:o}),this.warned=o===t.maxSlots-1,r<=ui||i&&c===1/0)break;let l=Math.min(c,r);i||(t.autoRotateResumeIn>0?(l=Math.min(l,t.autoRotateResumeIn),t.autoRotateResumeIn-=l):t.autoRotate&&(t.needsRotate&&(l=Math.min(l,1/120)),this.setTurntableAngle(t.turntableAngle+t.autoRotateSpeed*l)),t.elapsedSec+=l,c===1/0&&(t.idleSinceHitSec+=l,t.idleSinceHitSec>wd+ui&&(t.combo=0)));for(const u of t.cannons)u?.state==="charging"?u.chargeProgress+=l/(u.chargeDuration??Fa):u&&(u.fireCooldown=Math.max(0,u.fireCooldown-l));r-=l}}}const Pd={R:"red",G:"green",B:"blue",A:"amber",P:"purple"},Ct=[-1,1];class Ld{constructor(){V(this,"cells",[])}layer(e,t,i,s=0,r=0){const a=i.split(" ");a.forEach((c,o)=>{const l=r+o-Math.floor(a.length/2);for(let u=0;u<c.length;u++){if(c[u]===".")continue;const h=s+u-Math.floor(c.length/2),d=Pd[c[u]];if(!d)throw new Error("Invalid sculpture color "+c[u]);this.cells.push({gx:h,gy:e,gz:l,part:t,color:d})}})}mark(e,t,i){let s;for(const r of this.cells)r.gx===e&&r.gy===t&&(!s||r.gz>s.gz)&&(s=r);if(!s)throw new Error("Missing surface for "+i);s.accent=i}face(e,t=1){for(const i of Ct)this.mark(i*t,e,"eye"),this.mark(i*(t+1),e-1,"cheek")}}function Dd(n){n.layer(0,"base","BAB BAB RRB"),n.layer(1,"base","B ABA BABAB RAR R"),n.layer(2,"base","B ABBBA BBBBB RBBBR R"),n.layer(3,"torso","ABA AABAA AAAAAAA RAAAR R"),n.layer(4,"head","ABA AAA BRB"),n.layer(5,"accent","A A R"),n.face(2);for(const e of Ct)n.mark(e,4,"sprinkle");n.mark(0,5,"cherry")}function Bd(n){for(const e of Ct)n.layer(0,e<0?"leg_l":"leg_r","B A . A B",e,-1),n.layer(6,"ear","AA",e<0?-1:2,1),n.layer(7,"ear","A",2*e,1);n.layer(1,"torso","BAB ABA ABA BAB"),n.layer(2,"torso","AAA AAA RRR RBR"),n.layer(2,"accent","A A",0,-3),n.layer(3,"accent","B",0,-4),n.layer(3,"head","A AAA AAAAA RAAAR A",0,1),n.layer(4,"head","ABA AAAAA AABAA",0,1),n.layer(5,"head","AAA AAAAA RRR",0,1),n.layer(6,"accent","ARA",0,2),n.layer(7,"accent","A",0,2),n.face(4),n.mark(0,3,"nose")}function Id(n){n.layer(0,"base","B BBB B"),n.layer(1,"base","A BAB A"),n.layer(2,"torso","ABA AAA ABA"),n.layer(3,"torso","BAB BAAAB AAAAA BAAAB BAB"),n.layer(4,"head","GGG BGGGA BBBGGGA BBBRAAA BRRRA RRR"),n.layer(5,"head","GGG BGGGA BBRAA BRRRA RRR"),n.layer(6,"accent","G . B.R.A . R"),n.mark(0,6,"cherry");for(const e of Ct)n.mark(2*e,5,"sprinkle");for(const e of Ct)n.mark(e,3,"eye")}function Nd(n){n.layer(0,"base","G AAA GAAAG ABA B"),n.layer(1,"torso","ARA RAAAR AAAAA RAAAR ABA"),n.layer(2,"torso","BAB AAAAA BAAAB AAAAA BAB"),n.layer(3,"torso","ARA RAAAR AAAAA RAAAR ARA"),n.layer(4,"head","AGA GAG AGA"),n.layer(0,"accent","R",0,3),n.layer(1,"accent","R",0,3),n.layer(2,"accent","A",0,3),n.layer(5,"head","G GGG GGGGG GGG G"),n.layer(6,"head","G.G.G");for(const e of Ct)n.mark(2*e,2,"sprinkle")}function Ud(n){n.layer(0,"base","A"),n.layer(1,"base","A AAA A"),n.layer(2,"base","ARA AAA ARA"),n.layer(3,"base","R AAA RAAAR AAA R"),n.layer(4,"torso","AAA RAAAR AAAAA RAAAR AAA"),n.layer(5,"torso","GGG GBBBG GGGGG GBBBG GGG"),n.layer(6,"torso","G BGGGB GGGGG BGGGB G"),n.layer(7,"head","B RRR BRRRB RRR B"),n.layer(8,"head","RRB RRR BRR"),n.layer(4,"accent","G.....G"),n.layer(4,"accent","G",0,3),n.mark(0,8,"cherry");for(const e of Ct)n.mark(e,7,"sprinkle");n.face(6)}function Od(n){n.layer(0,"base","A.A A.A A.A",0,1),n.layer(1,"torso","B BBB BGGGB GGG G"),n.layer(2,"torso","BBB BBBBB BBGBB BGGGB GGG"),n.layer(3,"torso","BBB BBBBB BBGBB BGGGB GGG"),n.layer(4,"accent","A RRR ARRRA RRR A"),n.layer(3,"accent","R",1,3),n.layer(2,"accent","A",1,3),n.layer(5,"head","B BBB BBBBB GGG G"),n.layer(5,"accent","A",0,3),n.layer(6,"head","B BBB BBBBB GBG G"),n.layer(7,"head","R RRR R");for(const e of Ct){const t=e<0?"arm_l":"arm_r";n.layer(2,t,"B B",3*e),n.layer(3,t,"B",3*e),n.layer(4,t,"B",3*e),n.layer(6,"ear","R R",3*e)}n.face(6),n.mark(0,5,"bill")}function Gd(n){n.layer(0,"base","G GBG GAAAG GBG B"),n.layer(1,"torso","A AAA BAAAB ABA B"),n.layer(2,"torso","B ABA AAAAA AAA B"),n.layer(0,"accent","G",0,3),n.layer(1,"accent","G",0,3),n.layer(2,"accent","A",0,3),n.layer(3,"head","RBR RAAAR RAAAAAR BAAAAAB RAAAAAR RAAAR RBR"),n.layer(4,"head","A RRRRR ARRRA RRRRRRR ARRRA RRRRR A"),n.layer(5,"head","RAR RARRR ARRRA RRRAR A"),n.layer(6,"head","R RAR R");for(const e of Ct)n.mark(2*e,4,"sprinkle")}function kd(n){n.layer(0,"base","BBB BAAAB BAAAAAB BAAAAAB BAAAAAB BAAAB BBB"),n.layer(1,"torso","R AGAGA GAAAG AAAAAAA GAAAG AGAGA R"),n.layer(2,"torso","R RRRRR ARRRA RRRRRRR ARRRA RRRRR R"),n.layer(3,"head","B GGG BAAAB GGG B"),n.layer(4,"head","G BRB GRRRG BRB G"),n.layer(5,"head","RRR RAR RRR"),n.layer(5,"accent","B...G"),n.layer(6,"accent","B.R.G"),n.layer(7,"accent","A.R.A"),n.layer(8,"accent","R"),n.layer(9,"accent","A");for(const e of Ct)n.mark(2*e,7,"flame");n.mark(0,9,"flame");for(const e of Ct)n.mark(e,5,"sprinkle")}function zd(n){n.layer(0,"base","A AAA AABAA AAA A"),n.layer(1,"torso","GGG GABAG GBBBG GABAG GGG"),n.layer(2,"torso","R GRARG RBBBR GBBBBBG RBBBR GRARG R"),n.layer(3,"torso","A GGRGG GBBBG ABBBBBA GBBBG GGRGG A"),n.layer(4,"torso","BBB BGBGB GBBBG BGBGB BBB"),n.layer(5,"head","AAA ARA AAA"),n.layer(6,"accent","R R"),n.layer(2,"arm_l","G",-4),n.layer(3,"arm_l","BB",-4),n.layer(4,"arm_l","B BB B",-5),n.layer(5,"arm_l","A A A",-6),n.layer(1,"arm_r","GGG",4),n.layer(2,"arm_r","A",5),n.layer(3,"arm_r","A",5),n.layer(4,"arm_r","GGG",4),n.layer(5,"arm_r","AA",3),n.mark(0,3,"sprinkle")}function Hd(n){n.layer(0,"base","B GBBBG BBBBB BBBBBBB BBBBB GBBBG B"),n.layer(1,"torso","A AAAAA AAAAA AAAAA A"),n.layer(2,"torso","A AAAAA AAAAA AAAAAAA AAAAA AAAAA A"),n.layer(3,"torso","ARA AAAAA RAAAR AAAAA ARA"),n.layer(4,"head","A AAA AAAAA AAA A",0,1),n.layer(5,"head","A AAA AAAAA AAA A",0,1),n.layer(6,"head","BRB RGR BRB",0,1),n.layer(7,"accent","R BBB R",0,1),n.layer(4,"accent","RRR",0,4),n.layer(3,"accent","R A",0,-3),n.layer(4,"accent","A",0,-4);for(const e of Ct)n.layer(2,e<0?"arm_l":"arm_r","G G",3*e,-1),n.layer(3,e<0?"arm_l":"arm_r","G",3*e);n.face(5);for(const e of[-1,0,1])n.mark(e,4,"bill")}function Vd(n){n.layer(0,"base","P.P A.A A.A",0,1),n.layer(1,"torso","PPP PRRRP RRRRR PRPRP PGP"),n.layer(2,"torso","PGP PRPRP GGGGG PPGPP GPG"),n.layer(3,"torso","PPP PGGGP GGGGG PGPGP PGP"),n.layer(4,"head","P PPBPP PBBBP PBBBBBP PAAAP RPPPR A"),n.layer(5,"head","B PPPPP PAAAP PAAAAAP PPAPP BBPBB P"),n.layer(6,"head","P PPP PPPPP PPP P");for(const e of Ct){const t=e<0?"arm_l":"arm_r";n.layer(1,t,"P",3*e),n.layer(2,t,"R P",3*e),n.layer(3,t,"P",3*e),n.layer(6,"ear","P P",3*e),n.layer(7,"ear","PP",e<0?-2:3)}n.face(5),n.mark(0,4,"bill")}function Wd(n){n.layer(0,"base","P BBB BPPPB BBB P"),n.layer(1,"torso","B BPB PBPBR BPB B"),n.layer(2,"torso","BAB BPBPB BPPPB BBPBB PBA"),n.layer(3,"torso","BBB BAAAB GBABP BABAB BRB"),n.layer(4,"torso","BBB BAAAB BAAAB RBGBR BBB"),n.layer(5,"torso","BBB BGGGB BGGGB BGGGB BBB"),n.layer(6,"head","G BBBBB BRRRB ABRRRBA BGGRB BBBBB G"),n.layer(7,"head","B BRB BRRRB BRB B"),n.layer(8,"head","B BBB B"),n.layer(8,"accent","B",1,-1),n.layer(9,"accent","R",1,-1),n.layer(10,"accent","AG",2,-1),n.layer(11,"accent","BB",3,-1),n.layer(12,"accent","G",3,-1),n.face(5)}function Xd(n){for(const e of Ct)n.layer(0,e<0?"leg_l":"leg_r","R R . R P",e),n.layer(8,"ear",e<0?"RR RP":"RR PR",e<0?-1:2,1),n.layer(9,"ear","R",2*e,1);n.layer(1,"torso","R RPR RPPPR RPR R"),n.layer(2,"torso","R RPR RPPPR RPR R"),n.layer(3,"torso","RRR RGGGR RGGGR RGRGR RAR"),n.layer(4,"accent","G RRR GRGRG RRR G"),n.layer(5,"head","P RRRRR RAAAR RAAAAAR RAGAR ARBRA R",0,1),n.layer(6,"head","A RRRRR RBBBR RBBBBBR RRBRR RBRBR R",0,1),n.layer(7,"head","R RRR RRRRR RRR A",0,1),n.layer(1,"torso","R RRR R",0,-4),n.layer(2,"torso","RRR RRR RRR",-1,-4),n.layer(3,"torso","RRR RRR",-2,-4),n.layer(4,"accent","BBB",-4,-4),n.face(6),n.mark(0,5,"nose")}function qd(n){n.layer(0,"base","A GGG GPPPG GGG A"),n.layer(1,"base","GPG GPGPG PGPGP GPGPG GPG"),n.layer(2,"base","B GGGGG GPBPG BGBBBGB GBBBG GGGGG B"),n.layer(3,"torso","G GBG GBBBG GBG G"),n.layer(4,"torso","G GAG GAAAG GAG G"),n.layer(5,"torso","G GAG GAAAG GAG G"),n.layer(6,"torso","G GRG GRRRG GRG G"),n.layer(7,"torso","G GRG GRRRG GRG G"),n.layer(8,"head","G GGG G");for(const e of Ct){const t=e<0?"arm_l":"arm_r",i=e<0?4:5;n.layer(i,t,"G GGG G",4*e),n.layer(i+1,t,"G GGG G",5*e),n.layer(i+2,t,"G GGG G",5*e),n.layer(i+3,t,"A GGG G",5*e)}n.layer(9,"accent","R RGR R"),n.layer(10,"accent","A"),n.layer(9,"accent","R",5),n.face(7)}function Yd(n){for(const e of Ct)n.layer(0,e<0?"leg_l":"leg_r","R P . R P . R R",2*e);n.layer(1,"base","RRRRR RPPPR RPPPR RPPPR RGGGR RGGGR RGGGR RPRPR RRRRR"),n.layer(2,"torso","RRRRR RGGGR RBBBR",0,-3),n.layer(3,"torso","RBBBR BRRRB RBBBR",0,-3),n.layer(4,"torso","RRRRR RAAAR RAAAR",0,-3),n.layer(5,"head","RRARR RRRRR RRRRR RRRRR",0,-2),n.layer(2,"torso","RBR RBR RBR RRR RPR",0,1),n.layer(3,"torso","RBBBR RAAAR ARRRA RARAR RRARR",0,1),n.layer(4,"torso","RAR RRR RAR RRR GRG",0,1),n.layer(5,"accent","RRR",0,2),n.layer(6,"accent","R",0,2),n.layer(7,"accent","RGRGR",0,2),n.mark(0,3,"sprinkle")}function Zd(n){n.layer(0,"base","AAA AAPPPAA APPPPPA APPPPPA AGGGGGA AAGGGAA AAA"),n.layer(1,"base","AAAAA AGGGA AGGGA AGGGA AAAAA"),n.layer(2,"torso","AAA APA AAA"),n.layer(3,"torso","A APA A"),n.layer(4,"torso","A APA A");for(let e=2;e<=4;e++)for(const t of Ct)n.layer(e,"accent",e===3?"G":"A",t*2,-2),n.layer(e,"accent",e===3?"B":"A",t*2,2);n.layer(5,"head","AAPAA ABBABBA ABBBBBA PABBBAP ABBBBBA ARRARRA AAPAA"),n.layer(6,"head","R AAAAA ARRRA RARRRAR ARRRA AAAAA R"),n.layer(7,"head","B AAA GARAG AAA B"),n.layer(8,"head","A ARA A"),n.layer(9,"accent","A"),n.layer(10,"accent","R"),n.layer(11,"accent","A"),n.mark(0,11,"cherry")}function Kd(n){for(const e of Ct)n.layer(0,e<0?"leg_l":"leg_r","G A . G A",e);n.layer(1,"torso","GGG GAAAG GAAAG GAGAG GAG"),n.layer(2,"torso","GBG GBBBG GBBBBBG GBBBBBG GAAAAAG GAAAG GGG"),n.layer(3,"torso","GBG GPPPG GPPPPPG GPPPPPG GPPPPPG GBBBG GGG"),n.layer(4,"torso","GGG GGGGG GRRRG GRRRG GGG"),n.layer(5,"head","GGG GRRRG GRRRG RGRGR GRG",0,2),n.layer(6,"head","G GRG GRRRG GGG G",0,2),n.layer(7,"head","GGG GGG GPG",0,2),n.layer(5,"head","GGG",0,5),n.layer(6,"head","BGB",0,5),n.layer(2,"torso","G G GGG GGG",0,-5),n.layer(3,"torso","G G GGG",0,-5),n.layer(4,"accent","B P P G",0,-4),n.layer(5,"accent","R P B",0,-2),n.layer(6,"accent","P R",0,-1),n.layer(7,"accent","R",0,-1),n.face(6),n.mark(0,5,"nose")}function Qd(n){n.layer(0,"base","R RBR R"),n.layer(1,"base","B BAB BAAAB BAB B"),n.layer(2,"torso","BAB BAAAB AAAAA BAAAB BAB"),n.layer(3,"torso","BPB BPPPB PPPPP BPPPB BPB"),n.layer(4,"torso","BPB BPPPB GGGGG BGGGB BGB"),n.layer(5,"torso","BBB BGGGB BGGGB BGGGB BBB"),n.layer(6,"torso","BGB BRBRB PBRBP BBBBB GPG"),n.layer(7,"torso","BBB BRRRB BRRRB BRBRB BGB"),n.layer(8,"head","B BBB BRRRB BBB B"),n.layer(9,"head","BAB BBB BAB"),n.layer(10,"head","B BBB B"),n.layer(11,"accent","A");for(const e of Ct)for(let t=0;t<=5;t++)t<=3&&(n.layer(t,"accent",t===0?"A":"B",4*e),n.layer(t,"accent",t===0?"P":"B",0,4*e)),t>0&&(n.layer(t,"accent","B",3*e),n.layer(t,"accent","B",0,3*e));n.mark(0,6,"sprinkle")}function $d(n){n.layer(0,"base","PPPPP PAAAAAP PAAAAAP PAAAAAP PBBBBBP PBBBBBP PPPPP"),n.layer(1,"torso","PPPPP PBBBBBP PBBBGGP PGGGGGP PGGGGGP PGGGGGP PRPRP"),n.layer(2,"torso","PPPPPPP PPPRPPP PPRRRPP PRRRRRP PPRRRPP PPPRPPP PPPAPPP");for(const e of Ct)for(const t of Ct){for(let i=3;i<=5;i++)n.layer(i,"head",i===4?"B":"P",3*e,3*t),n.layer(i,"head","P",2*e,3*t),n.layer(i,"head","P",3*e,2*t);n.layer(6,"accent",e===t?"R":"G",3*e,3*t)}n.layer(3,"head","P PRP PRRRP PAP P"),n.layer(4,"head","PPP PAP PPP"),n.layer(5,"head","G PPP G"),n.layer(6,"head","A"),n.layer(7,"accent","RR"),n.layer(0,"accent","AAA",0,4),n.layer(1,"accent","PAP",0,4),n.layer(2,"accent","P",0,4),n.layer(3,"accent","P.....P"),n.layer(3,"accent","P . . . . . P")}function Jd(n){n.layer(0,"base","AAA APPPA APPPA APPPA AAA"),n.layer(1,"torso","AAA APPPA APPPA APPPA AAA"),n.layer(2,"torso","A AABAA ABBBA ABBBBBA ABBBA AABBA A"),n.layer(3,"torso","AAA AGGGA AGGGA AGGGA AAA"),n.layer(4,"accent","R AAA RAGAR AAA R"),n.layer(4,"accent","A",0,3),n.mark(0,4,"cherry"),n.layer(5,"head","AARAA AGGAGGA AGGGGGA AARRRAA PAAAP"),n.layer(6,"head","AAAAA ARRRRRA ARRRRRA AARRRAA BAAAB"),n.layer(7,"head","APA AAAAA ABABA AAAAA AAA");for(const e of Ct)n.layer(8,"ear",e<0?"AA AP":"AA PA",e<0?-1:2,1),n.layer(9,"ear","A",2*e,1);n.layer(2,"arm_l","AAA",-4,2),n.layer(2,"arm_l","AAA",-4,3),n.layer(3,"arm_l","AA AA",-4,4),n.layer(4,"arm_l","AA AA",-4,4),n.layer(5,"arm_l","GG AA",-5,5),n.layer(6,"arm_l","AA AA",-5,5),n.layer(7,"arm_l","AA GG",-5,5),n.layer(8,"arm_l","BB",-5,4),n.layer(8,"arm_l","A",-5,5),n.layer(2,"arm_r","AA",2,3),n.layer(3,"arm_r","BA",2,3),n.face(6,2),n.mark(0,5,"nose")}const jd=[["cupcake",Dd],["corgi",Bd],["sundae",Id],["pineapple",Nd],["icecream",Ud],["penguin",Od],["mushroom",Gd],["cake",kd],["teapot",zd],["duck",Hd],["owl",Vd],["boba",Wd],["fox",Xd],["cactus",qd],["train",Yd],["carousel",Zd],["dino",Kd],["rocket",Qd],["castle",$d],["luckycat",Jd]];function ef(n){const[e,t]=jd[n-1],i=new Ld;return t(i),{theme:e,cells:i.cells}}const tf=[{name:"Berry Cream Cupcake",board:"....55 800055 88822. 66441. .66411 ..3377",colors:"RBBABABBR"},{name:"Crowned Berry Corgi",board:"33440. .3300. 22.077 221115 261.15 .66...",colors:"RABBABAA"},{name:"Rainbow Sundae",board:"6663.. .6.335 000235 .1.222 111.44 .7744.",colors:"GGARABRA"},{name:"Pineapple House",board:".4488. ..4811 77.336 722396 220.96 ..0555",colors:"ABRBRRAGGB"},{name:"Double Waffle Cone",board:".22... .211.. 550444 550008 533768 99.76.",colors:"RBRAGBGGAA",ice:"0000001000"},{name:"Chilly Penguin",board:"33.... 3.5266 .55222 4.0011 4.0011 4...11",colors:"AGBBRGG",ice:"0202000"},{name:"Fairy Toadstool",board:"444.77 ...522 115522 .11622 .36600 .3..0.",colors:"GRBBGRAA",ice:"00010002"},{name:"Party Tier Cake",board:"6.118. 660084 569044 5.994. 37722. 333.2.",colors:"ARAGAGGBRR",ice:"0001000002",key:"8"},{name:"Blossom Teapot",board:"6.4422. 664.22. 6..833a 11.833a 517733. 55999.0 ....900",colors:"RGAARGGGAAB",ice:"00100010000",key:"9"},{name:"Bubble Bath Duck",board:"1....4. 11..44. 1.22255 9802..5 9800666 9.0.333 .77.333",colors:"RRBAGBGBBR",ice:"3020002000",key:"7"},{name:"Starry Berry Owl",board:".0.aa.. 000.339 622.339 66223.. 644.177 445.177 885557.",colors:"RAGBGAGGBPB",ice:"00020001010",key:"0",horizontal:"6",vertical:"1"},{name:"Rainbow Boba",board:"..7755. 400055. 4..0559 .662.39 6622233 111.83. .1..88.",colors:"APAPPGGRAB",ice:"2200010000",key:"8",horizontal:"6",vertical:"8"},{name:"Grape Kitsune",board:"..3337. 0033377 .0.99.6 ..11166 .4222bb .444255 aa88.55",colors:"GBRBPPABAGPA",ice:"023020000000",key:"b",horizontal:"7",vertical:"8"},{name:"Fiesta Bloom",board:".aa55.. b3.5577 b3.247. ..22411 66299.1 6689901 6.88000",colors:"PBBAPRBBAAAG",ice:"003000200100",key:"8",horizontal:"7",vertical:"8"},{name:"Candy Express",board:"7aa.111 7a39996 .332..6 44422.6 4548800 .558800 .....00",colors:"PBAAGAPARAP",ice:"00000000113",key:"1",horizontal:"14",vertical:"5"},{name:"Mini Carousel",board:".4bbb.. 4411777 00.11.3 00.5533 022.53. .a22886 aa99986",colors:"GBBABRPRPGBB",ice:"000300000230",key:"1",horizontal:"4b",vertical:"5"},{name:"Toy Stego",board:"33111.8 33..188 3.9908. 666000. 66622.5 47.2255 47.225.",colors:"ARAPBPPRBG",ice:"2003000001",key:"5",horizontal:"5",vertical:"12"},{name:"Starburst Rocket",board:"9366bb. 936.b2. 9350022 .55.00. 8887.11 .847a11 .444a1.",colors:"GPARAGGPBGRR",ice:"001000013000",key:"b",horizontal:"1",vertical:"34"},{name:"Sugar Castle",board:".662229 .662229 11774.9 11..444 1100.88 5553388 .5.338.",colors:"GGBAAGRPRB",ice:"0030100200",key:"9",horizontal:"02",vertical:"3"},{name:"Grand Lucky Cat",board:"..45596 .444596 a000596 aa0111. a7.1118 .773.28 ..33228",colors:"ABPPPRBGPPG",ice:"32001000000",key:"6",horizontal:"26",vertical:"5"}],gc={R:"red",B:"blue",A:"amber",G:"green",P:"purple"},nf=[22,25,28,30,32,34,37,39,40,42,43,45,47,49,51,52,53,56,59,62];function sf(n){return n.split("/").flatMap((e,t)=>[...e].flatMap((i,s)=>i==="#"?[{dr:t,dc:s}]:[]))}const La=[[],[],["##","#/#"],["###","#/#/#","##/#.","#./##","##/.#",".#/##"],["##/##","#./#./##",".#/.#/##","###/.#.",".##/##.","##./.##","#../###",".#/##/#.","###/..#"],["##/##/#.","#.#/###","###/##.","##/.#/##"],["###/###","##/##/##"]].map(n=>n.map(sf));function rf(n,e,t){const i=new Map;for(const h of t)i.set(h.color,(i.get(h.color)??0)+1);for(const h of e)i.set(h.color,i.get(h.color)-h.ammo);const s=[...i].filter(([,h])=>h!==0).map(([h,d])=>{if(d<2)throw new Error("Invalid color budget on Lv "+n+" for "+h);return{color:h,cells:d,count:Math.ceil(d/6),used:0}}),r=nf[n-1]-e.length,a=s.reduce((h,d)=>h+d.count,0),c=s.reduce((h,d)=>h+Math.floor(d.cells/2),0);if(r<a||r>c)throw new Error("Invalid queue length on Lv "+n);for(let h=a;h<r;h++){const d=s.filter(f=>f.cells>=(f.count+1)*2).sort((f,m)=>m.cells/m.count-f.cells/f.count)[0];d.count++}const o=n<=3?3:n<=6?4:n<=12?5:n<=18?6:7,l=[],u=La.map((h,d)=>(n+d)%(h.length||1));for(;l.length<r;){const h=s.filter(p=>p.used<p.count).sort((p,_)=>(p.used+.5)/p.count-(_.used+.5)/_.count)[0],d=h.count-h.used,f=[0,1,-1,0,-1,2,-1][(n+l.length)%7],m=Math.max(2,h.cells-6*(d-1),Math.min(6,h.cells-2*(d-1),Math.round(h.cells/d)+f)),v=La[m][u[m]++%La[m].length].map(p=>({...p}));l.push({color:h.color,cells:v}),h.used++,h.cells-=m}if(n>=11){const h=new Map;for(const v of t)v.depthFromSurface||h.set(v.color,(h.get(v.color)??0)+1);const d=[...h].sort((v,p)=>p[1]-v[1])[0][0],f=[],m=[];for(const v of e)h.set(v.color,h.get(v.color)-v.ammo);for(const v of l){const p=h.get(v.color);v.color!==d&&p>=-4?(f.push(v),h.set(v.color,p-v.cells.length)):m.push(v)}l.splice(0,l.length,...f,...m)}return l.map((h,d)=>({...h,id:"q"+d,ammo:h.cells.length,iceCount:0,axisLock:null,hasKey:!1,waveIndex:1+Math.floor(d*o/r)}))}function af(n,e){const t=e+1,{theme:i,cells:s}=ef(t),r=bd(s),a=new ml(s,r).shellDepths(),c=Math.max(...a),o=s.map((v,p)=>({...v,id:"v"+p,depthFromSurface:a[p],layer:c-a[p]})),l=n.board.split(" "),u=l.length,h=[...n.colors].map((v,p)=>{const _=p.toString(36),M=l.flatMap((b,g)=>[...b].flatMap((S,C)=>S===_?[{r:g,c:C}]:[])),E=Math.min(...M.map(b=>b.r)),y=Math.min(...M.map(b=>b.c)),R=M.map(b=>({dr:b.r-E,dc:b.c-y}));return{id:_,color:gc[v],r:E,c:y,cells:R,ammo:R.length,iceCount:Number(n.ice?.[p]??0),hasKey:n.key===_,axisLock:n.horizontal?.includes(_)?"horizontal":n.vertical?.includes(_)?"vertical":null}}),d=["top","right","bottom","left","right"],m=[...t<=2?"RBAB":t<=10?"RBAG":"RBAGP"].map((v,p)=>{const _=d[p],M=t>=11&&_==="right";return{id:p===4?"rightLower":_,side:_,color:gc[v],locked:t>=8&&_==="left",start:M?p===4?4:0:1,span:M?3:u-2}});return{level:t,sculptureTheme:i,bounds3d:r,fireInterval:(48-Math.round(18*e/19))/1e3,name:n.name,rows:u,cols:u,maxSlots:4,blocks:h,gates:m,golemVoxels:o,spawnQueue:rf(t,h,o),tutorialHint:e===0?{blockId:"0",gateId:"top"}:void 0,tools:{undo:3,melt:1,hint:2}}}const Mo=tf.map(af);function js(n){return Mo[Number.isFinite(n)?Math.max(0,Math.min(Mo.length-1,Math.trunc(n)-1)):0]}function of(n){return pl(n).map(({path:e,...t})=>({...t,distance:e.length-1}))}function qu(n){const e=[];for(const t of n.blocks)for(const i of Vi(n,t))!i.distance||Ss(n,t,i.r,i.c)||e.push({blockId:t.id,gateId:"",targetR:i.r,targetC:i.c,distance:i.distance});return e.sort((t,i)=>t.distance-i.distance)}function _c(n,e){const t=n.blocks.find(r=>r.id===e.blockId),i=n.exposedColorCounts[t.color],s=n.cannons.some(r=>r?.color===t.color);return(i>=t.ammo?100:i?50:0)+(s?30:0)+(t.hasKey?20:0)+Math.min(15,i)-e.distance}function lf(n){if(n.status!=="playing")return null;const e=!n.cannons.includes(null),t=of(n).filter(u=>{if(!e)return!0;const h=n.blocks.find(d=>d.id===u.blockId);return Cs(n,h.color)>=0}),i=n.tutorialActive&&js(n.level).tutorialHint;let r=i&&t.find(u=>u.blockId===i.blockId&&u.gateId===i.gateId)||t.sort((u,h)=>_c(n,h)-_c(n,u))[0];if(!r&&!e&&(r=cf(n)[0]??qu(n)[0]),!r)return null;const{blockId:a,gateId:c,targetR:o,targetC:l}=r;return{blockId:a,gateId:c,targetR:o,targetC:l}}function cf(n,e=[]){const t=new Set(e.map(i=>i.blockId));return qu(n).filter(i=>{if(i.distance>2)return!1;const s=n.blocks.map(a=>a.id===i.blockId?{...a,r:i.targetR,c:i.targetC}:a),r={...n,blocks:s};return pl(r).some(a=>!t.has(a.blockId))&&Vu(r)})}function gl(n,e){return e&&n.cannons.some(t=>t?.color===e)?!1:!n.cannons.includes(null)&&(n.needsRotate||n.cannons.some(t=>t&&t.state!=="waiting"))}function _l(n){if(!n.tools.melt||n.status!=="playing")return null;const e=n.gates.find(i=>i.locked);if(e)return{gateId:e.id};let t;for(const i of n.blocks)i.iceCount>(t?.iceCount??0)&&(t=i);return t?{blockId:t.id}:null}class uf{constructor(e=1,t=Mo.length){V(this,"engine");V(this,"history",[]);V(this,"events",[]);const i=js(t).level;this.engine=rr.start(js(Math.min(e,i)),i,this.events)}getState(){return Xu(this.engine.state,!0)}reset(e=this.engine.state.level){const{maxLevels:t}=this.engine.state;this.history.length=this.events.length=0,this.engine=rr.start(js(Math.min(e,t)),t,this.events)}tick(e){Number.isFinite(e)&&e>0&&this.engine.advance(e)}flushAnimations(){this.engine.advance()}drainEvents(){return this.events.splice(0)}getExposedVoxels(){return this.engine.exposed().map(e=>({...e}))}getExposedColors(){return{...this.engine.state.exposedColorCounts}}getTurntableAngle(){return this.engine.state.turntableAngle}setTurntableAngle(e,t=0){this.engine.setTurntableAngle(e,t)}rotateTurntableBy(e){this.setTurntableAngle(this.getTurntableAngle()+e,1.8)}setAutoRotate(e){this.engine.state.autoRotate=e}getTargetableVoxels(e=this.getTurntableAngle(),t){return this.engine.getTargetableVoxels(e,t).map(i=>({...i}))}getWaveQueueState(){const{blocks:e,spawnQueue:t,initialTotalCells:i,totalSpawnedCount:s,cannons:r,golemVoxels:a}=this.engine.state,c=Zr();let o=!0;for(const l of[...e,...t])l.ammo!==l.cells.length&&(o=!1),c[l.color]+=l.cells.length;for(const l of r)l&&(c[l.color]+=l.ammo);for(const l of a)l.alive&&c[l.color]--;return{initialTotalCells:i,totalSpawnedCount:s,queueRemainingBlocks:t.length,queueRemainingCells:ds(t),onBoardBlocks:e.length,onBoardCells:ds(e),nextPreview:t.slice(0,3).map(({id:l,color:u,cells:h,ammo:d,hasKey:f,iceCount:m,axisLock:v})=>({id:l,color:u,cells:h.map(p=>({...p})),ammo:d,hasKey:f,iceCount:m,axisLock:v})),exact1to1Verified:o&&Cd.every(l=>c[l]===0)}}get3DVoxelStats(){const e=this.engine.state;return{total:e.totalVoxels,remaining:e.remainingVoxels,exposedByColor:{...e.exposedColorCounts},frontFacingByColor:{...e.frontFacingColorCounts},turntableAngle:e.turntableAngle,autoRotate:e.autoRotate,needsRotate:e.needsRotate}}getReachablePositions(e){const t=this.engine.state,i=t.blocks.find(s=>s.id===e);return i?Vi(t,i).map(({r:s,c:r})=>({r:s,c:r})):[]}canSlideTo(e,t,i){return this.getReachablePositions(e).some(s=>s.r===t&&s.c===i)}findMatchingGateAt(e,t,i){const s=Ss(this.engine.state,e,t,i);return s&&{...s}}findDrainPath(e,t){const i=this.engine.state,s=i.blocks.find(r=>r.id===e);return s?$s(i,s,t):null}snapshot(e){const t=this.engine.state;t.tools.undo&&(this.history.push({engine:this.engine.fork(this.events),action:e}),this.history.length>t.tools.undo&&this.history.shift(),t.canUndo=!0)}undo(){const{tools:e,hintsUsed:t,undosUsed:i,autoRotate:s,turntableAngle:r,autoRotateResumeIn:a}=this.engine.state;if(!e.undo||!this.history.length)return!1;const{engine:c,action:o}=this.history.pop(),l=c.state;return l.tools={...e,undo:e.undo-1,melt:e.melt+(o==="melt"?1:0)},l.hintsUsed=t,l.undosUsed=i+1,l.canUndo=l.tools.undo>0&&this.history.length>0,l.autoRotate=s,l.autoRotateResumeIn=a,this.events.length=0,this.engine=c,this.engine.setTurntableAngle(r),!0}melt(){const e=this.engine.state,t=_l(e);if(!t)return!1;if(this.snapshot("melt"),"gateId"in t){const i=e.gates.find(s=>s.id===t.gateId);i.locked=!1,this.events.push({type:"gate_unlock",gateId:i.id})}else{const i=e.blocks.find(s=>s.id===t.blockId);i.iceCount=0,this.events.push({type:"ice_melt",blockId:i.id,remainingIce:0})}return e.tools.melt--,e.meltsUsed++,e.hintMove=null,!0}resolveMove(e){const t=this.engine.state,[i,s,r,a,c]=e.split(":");if(c!==void 0)return null;const o=t.blocks.find(f=>f.id===s);if(!o||o.draining||o.iceCount>0)return null;const l=Cs(t,o.color)>=0;let u;if(i==="slide"&&/^\d+$/.test(r)&&/^\d+$/.test(a))u={r:Number(r),c:Number(a)};else if(i==="drain"&&r&&(a===void 0||a==="drag")&&l){const f=$s(t,o,r);return f&&{blockId:s,...f,viaDrag:a==="drag"}}else if(i==="tap_block"&&r===void 0){const f=$s(t,o);if(f&&l)return{blockId:s,...f};if(f||(u=yd(t,o),!u))return null}else return null;const h=Hu(t,o,u.r,u.c);if(!h)return null;const d=l?Ss(t,o,u.r,u.c)?.id??"":"";return!d&&u.r===o.r&&u.c===o.c?null:{blockId:s,gateId:d,targetR:u.r,targetC:u.c,path:h}}applyAction(e){const t=this.engine.state,i=r=>{const{combo:a,status:c}=this.engine.state;return{accepted:r,clearedCount:0,combo:a,status:c}};if(e==="ui:retry")return this.reset(),i(!0);if(e==="ui:next"&&t.level<t.maxLevels)return this.reset(t.level+1),i(!0);if(e==="tool:undo")return i(this.undo());if(t.status!=="playing")return i(!1);if(e==="ui:autorotate")return this.setAutoRotate(!t.autoRotate),i(!0);if(e==="tool:melt")return i(this.melt());if(e==="tool:hint"){if(t.hintMove)return i(!0);if(!t.tools.hint)return i(!1);const r=lf(t);return r?(t.hintMove=r,t.tools.hint--,t.hintsUsed++,i(!0)):i(!1)}const s=this.resolveMove(e);return s?(this.snapshot("move"),this.engine.move(s),i(!0)):i(!1)}}function hf(n,e){const t=n.getState(),i=e.getControls();if(e.rulesOpen)return i;if(e.selecting)return i.filter(l=>l.id.startsWith("level:"));if(t.status!=="playing"){const l=t.level===t.maxLevels||e.justCompletedAll,u=t.status==="lost"?"ui:retry":l?"ui:levels":"ui:next";return i.filter(h=>h.id==="ui:skip"||h.id===u)}const s=[],r=[],a=[],c=[];for(const l of t.blocks){if(l.iceCount||l.draining||!e.isBlockInteractable(l.id))continue;const u=n.findDrainPath(l.id);if(u&&Cs(t,l.color)>=0)(t.frontFacingColorCounts[l.color]?s:t.exposedColorCounts[l.color]?r:a).push(e.blockTarget(l));else{if(u&&gl(t,l.color))continue;n.getReachablePositions(l.id).length>1&&c.push(e.blockTarget(l))}}const o=[...s,...r,...a,...c];return o.length?o:t.blocks.length?i.filter(l=>l.id==="tool:undo"&&t.canUndo||l.id==="tool:melt"&&t.tools.melt>0&&(t.gates.some(u=>u.locked)||t.blocks.some(u=>u.iceCount))):i.filter(l=>l.id==="ui:fast")}function df(n,e,t,i,s){const r=a=>{const{left:c,top:o}=t.getBoundingClientRect();return a.map(l=>({...l,x:l.x+c,y:l.y+o}))};window.__GAME_DEBUG__={...s,version:"1.0",isRulesOpen:()=>e.rulesOpen,getLayoutMetrics:()=>e.getLayoutMetrics(),getSlideAnimTelemetry:()=>e.getSlideAnimTelemetry(),getWaveQueueState:()=>n.getWaveQueueState(),getState:()=>n.getState(),getInteractiveTargets:()=>r(hf(n,e)),getControls:()=>r(e.getControls()),loadLevel:i,resetLevel:()=>i(n.getState().level),getTurntableAngle:()=>n.getTurntableAngle(),get3DVoxelStats:()=>n.get3DVoxelStats(),getStageRect:()=>{const{left:a,top:c}=t.getBoundingClientRect(),{x:o,y:l,w:u,h}=e.stageRect;return{x:o+a,y:l+c,w:u,h}}}}const Yu=["#F3D3A6","#E0B078","#C48A52","#8E5A31"],Ei={background:["#FFF8EC","#FFF1D9","#FFE3BE"],ink:"#4A2C2A",inkSoft:"#7A503C",wood:Yu,tile:"#FFF6E6",tileAlt:"#F7E7CE",bevel:"#DFC19A",card:"#FFFDF7",border:"#D7A46E"},at={red:{main:"#FF4D6D",light:"#FF9AB0",dark:"#D9264B",deep:"#881337",glow:"rgba(255, 77, 109, 0.55)",rune:"diamond"},green:{main:"#22C55E",light:"#86EFAC",dark:"#15803D",deep:"#14532D",glow:"rgba(34, 197, 94, 0.55)",rune:"leaf"},blue:{main:"#3B82F6",light:"#93C5FD",dark:"#1D4ED8",deep:"#1E3A8A",glow:"rgba(59, 130, 246, 0.55)",rune:"droplet"},amber:{main:"#F59E0B",light:"#FDE68A",dark:"#D97706",deep:"#92400E",glow:"rgba(245, 158, 11, 0.55)",rune:"star"},purple:{main:"#9B5DE5",light:"#D8B4FE",dark:"#7C3AED",deep:"#4C1D95",glow:"rgba(155, 93, 229, 0.58)",rune:"grape"}},Fs=Math.PI*2,[aa,vc,vl,ki]=Yu,{ink:ze,inkSoft:Ml}=Ei,wt="#FFFFFF",er=n=>Math.max(0,Math.min(n,1));function ni(n,e,t,i,s,r){n.beginPath(),n.roundRect(e,t,i,s,Math.max(0,Math.min(r,i/2,s/2)))}function sn(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function Ps(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&sn(n,t,i)}function Ut(n,e,t,i,s,r,a,c,o=1){ni(n,e,t,i,s,r),Ps(n,a,c,o)}function mt(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,Fs),Ps(n,s,r,a)}function Ge(n,e,t,i,s,r,a,c){const o=n.createLinearGradient(e,t,i,s);return o.addColorStop(0,r),c&&o.addColorStop(.52,a),o.addColorStop(1,c??a),o}function tt(n,e,t,i,s,r,a,c=1,o=0){n.beginPath(),n.ellipse(e,t,i,s,o,0,Fs),Ps(n,r,a,c)}const Mc=new Map;function he(n,e,t,i,s=1){let r=Mc.get(e);r||(r=new Path2D(e),Mc.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function Dn(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),he(n,"M0 -1 Q.09 -.06 .85 0 Q.09 .06 0 1 Q-.09 .06 -.85 0 Q-.09 -.06 0 -1Z",wt),n.restore()}const bi={0:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0]],1:[[1,3,4,0,4,12],[1,12,7,12]],2:[[0,2,2,0,6,0,8,2,8,4,0,11,0,12,8,12]],3:[[0,1,2,0,6,0,8,2,8,4,6,6,3,6],[6,6,8,8,8,10,6,12,2,12,0,11]],4:[[6,12,6,0,0,8,8,8]],5:[[8,0,1,0,0,6,3,5,6,5,8,7,8,10,6,12,2,12,0,11]],6:[[7,0,4,0,0,5,0,10,2,12,6,12,8,10,8,7,6,5,3,5,0,7]],7:[[0,0,8,0,3,12]],8:[[2,6,0,4,0,2,2,0,6,0,8,2,8,4,6,6,2,6,0,8,0,10,2,12,6,12,8,10,8,8,6,6]],9:[[1,12,4,12,8,7,8,2,6,0,2,0,0,2,0,5,2,7,5,7,8,5]],"+":[[0,6,8,6],[4,2,4,10]],"=":[[0,3.5,8,3.5],[0,8.5,8,8.5]],"&":[[8,12,1,4,1,2,3,0,5,0,7,2,7,3,0,9,0,10,2,12,4,12,8,7]],"%":[[0,12,8,0],[0,1,.35,1.5],[7.65,10.5,8,11]],"°":[[3,0,5,0,6,1,6,3,5,4,3,4,2,3,2,1,3,0]],"±":[[0,4,8,4],[4,0,4,8],[0,12,8,12]],"?":[[0,2,2,0,6,0,8,2,8,4,4,7,4,8],[4,11.5,4,12]],A:[[0,12,0,5,3,0,5,0,8,5,8,12],[0,7,8,7]],B:[[0,0,6,0,8,2,8,4,6,6,0,6],[6,6,8,8,8,10,6,12,0,12,0,0]],C:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10]],D:[[0,0,5,0,8,3,8,9,5,12,0,12,0,0]],E:[[8,0,0,0,0,12,8,12],[0,6,6,6]],F:[[8,0,0,0,0,12],[0,6,6,6]],G:[[8,2,6,0,2,0,0,2,0,10,2,12,6,12,8,10,8,7,5,7]],H:[[0,0,0,12],[0,6,8,6],[8,0,8,12]],I:[[1,0,7,0],[4,0,4,12],[1,12,7,12]],J:[[2,0,8,0,8,10,6,12,2,12,0,10]],K:[[0,0,0,12],[8,0,0,7],[3,5,8,12]],L:[[0,0,0,12,8,12]],M:[[0,12,0,0,4,7,8,0,8,12]],N:[[0,12,0,0,8,12,8,0]],P:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7]],Q:[[2,0,6,0,8,2,8,10,6,12,2,12,0,10,0,2,2,0],[5,9,8,12]],R:[[0,12,0,0,6,0,8,2,8,5,6,7,0,7],[4,7,8,12]],S:[[8,1,6,0,2,0,0,2,0,4,2,6,6,6,8,8,8,10,6,12,2,12,0,11]],T:[[0,0,8,0],[4,0,4,12]],U:[[0,0,0,10,2,12,6,12,8,10,8,0]],V:[[0,0,0,4,4,12,8,4,8,0]],W:[[0,0,0,12,4,6,8,12,8,0]],X:[[0,0,8,12],[8,0,0,12]],Y:[[0,0,4,6,8,0],[4,6,4,12]],Z:[[0,0,8,0,0,12,8,12]]," ":[],"-":[[0,6,8,6]],"—":[[0,6,8,6]],"·":[[4,6,4,6.5]],".":[[4,11,4,12]],":":[[4,3,4,4],[4,9,4,10]],"/":[[0,12,8,0]],"!":[[4,0,4,7],[4,11,4,12]]};bi.O=bi[0];bi["×"]=bi.X;for(const n of Object.keys(bi))bi[n.toLowerCase()]=bi[n];function Jt(n,e,t,i,s,r,a,c=1/0){if(!e||s<=0||c<=0)return;a===void 0&&r!==ze&&r!==Ml&&(a=ze),n.save(),n.lineJoin=n.lineCap="round";const o=Math.min(s/15,c/(e.length*12));n.beginPath();for(let l=0;l<e.length;l++){const u=bi[e[l]];if(!u){n.textAlign="center",n.textBaseline="middle",n.font="900 "+s+"px system-ui, sans-serif";const f=Number.isFinite(c)?c:2*s*e.length;a&&(n.lineWidth=s*.2,n.strokeStyle=a,n.strokeText(e,t,i,f)),n.fillStyle=r,n.fillText(e,t,i,f),n.restore();return}const h=t+(12*l-6*e.length+2)*o,d=i-6*o;for(let f=0;f<u.length;f++){const m=u[f];n.moveTo(h+m[0]*o,d+m[1]*o);for(let v=2;v<m.length;v+=2)n.lineTo(h+m[v]*o,d+m[v+1]*o)}}a&&sn(n,a,o*5.65),sn(n,r,o*2.85),n.restore()}function ff(n,e,t,i,s){const r=String(s),a=i*(r.length>1?2.34:1.95);Ut(n,e-a/2,t-i*.86,a,i*1.92,i*.73,"#C67932",ze,i*.16),Ut(n,e-a*.48,t-i*.86,a*.96,i*1.65,i*.66,Ge(n,e,t-i,e,t+i,"#FFFFCF","#FFDB66","#FFAB32")),Jt(n,r,e,t-i*.04,i*1.2,ze,void 0,a*.85)}function ii(n,e,t,i,s,r=1){if(s<=0||r<=0)return;const a=at[e];switch(n.save(),n.translate(t,i),n.scale(s/100,s/100),n.globalAlpha*=er(r),n.lineJoin=n.lineCap="round",e){case"red":n.rotate(.38),he(n,"M0 -28 C-35 -38 -54 -10 -24 30 Q0 66 24 30 C54 -10 35 -38 0 -28Z",Ge(n,-20,-27,17,40,"#FFB5AB","#FF5360","#DF223E"),a.deep,5.8),he(n,"M-28 -7 Q-26 -17 -18 -18",null,"#FFF5E2",5);for(let c=0;c<3;c++)for(let o=0;o<3-c;o++)tt(n,(o-1+c/2)*16,c*14,2.8,4.3,"#FFE7D7");he(n,"M-2 -32 Q-12 -57 -18 -46 Q-20 -42 -12 -35 Q-37 -41 -31 -32 Q-27 -24 -14 -23 Q-21 -12 -12 -13 Q-3 -14 2 -23 Q17 -13 24 -19 Q27 -22 17 -29 Q37 -37 27 -40 Q16 -43 4 -34Z",Ge(n,0,-45,0,-16,"#D8FD6F","#55B535"),"#355921",4.8);break;case"green":n.rotate(.58),tt(n,0,0,39,46,"#84D737",a.deep,5.4),tt(n,0,0,32,39,Ge(n,0,-38,0,39,"#EBFD99","#B4E64F"));for(let c=0;c<12;c++){const o=c*Fs/12;tt(n,Math.cos(o)*21,Math.sin(o)*26,4.8,2.5,ze,void 0,1,o)}tt(n,0,0,13,17,"#FFFBC1"),he(n,"M-31 -13 Q-27 -27 -16 -32",null,"#FFFFFFA6",4.2);break;case"blue":n.rotate(-.24),tt(n,0,4,42,41,Ge(n,-14,-32,14,42,"#ADD9FF","#5484EC","#3440B8"),a.deep,5.4),he(n,"M-22 -19 Q-27 -27 -13 -28 L-10 -37 Q-9 -44 1 -38 L8 -35 Q26 -43 23 -30 L21 -25 Q36 -14 20 -13 L12 -13 Q5 -1 -3 -12 L-6 -16Z","#3965BB",a.deep,4.4),tt(n,3,-25,9,5,a.deep),tt(n,-24,-4,5.1,9,"#F5FCFF",void 0,1,.46),mt(n,-15,-12,2.5,wt),he(n,"M7 34 Q21 32 29 20",null,"#729BFF",4);break;case"amber":he(n,"M-33 17 C-27 6 -36 -16 -15 -28 C2 -39 32 -29 36 -6 C41 26 9 48 -25 41 Q-51 34 -33 17Z",Ge(n,-20,-30,20,36,"#FFF697","#FFD12D","#FF9E14"),a.deep,5.5),he(n,"M4 -29 Q-1 -43 -8 -43",null,Ml,5.2),he(n,"M4 -30 Q24 -56 43 -30 Q24 -18 4 -30Z",Ge(n,10,-42,28,-24,"#C6F469","#58C549"),"#3E6119",4.8),he(n,"M-22 -3 Q-21 -16 -9 -19",null,"#FFFFDE",5.6),Dn(n,12,9,12);break;case"purple":{const c=Ge(n,-7,-14,6,15,"#F6D5FF",a.main,"#6824BC");for(let o=2;o>=0;o--)for(let l=0;l<3-o;l++)n.save(),n.translate((l-1+o/2)*29,-13+o*23),mt(n,0,0,15.6,c,a.deep,3.6),he(n,"M-10 -2 Q-9 -9 -2 -10",null,"#FFF9FF",4.3),he(n,"M4 10 Q10 8 10 3",null,"#E0ABFF",2.1),n.restore();he(n,"M0 -24 Q-2 -39 -14 -43",null,"#355921",7),he(n,"M0 -24 Q-2 -39 -14 -43",null,"#98D937",3),he(n,"M-1 -30 Q6 -51 32 -45 Q25 -43 29 -37 Q18 -23 -1 -30Z",Ge(n,8,-47,17,-26,"#DBFF76","#45B43D"),"#315925",3.7),he(n,"M1 -31 Q8 -36 19 -39",null,"#F3FFB1",2.3);break}}n.restore()}function _i(n,e,t,i,s,r={}){if(i<=0)return;const a=at[s];n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round";const c=Math.min(6,180/i),o=c*.5+.68,l=r.connectLeft?-30:o,u=r.connectTop?-30:o,h=r.connectRight?130:100-o,d=r.connectBottom?130:100-o,f=h-l,m=d-u,v=o+c/2,p=r.connectLeft?-v:0,_=r.connectTop?-v:0;if(n.beginPath(),n.rect(p,0,100-p+(r.connectRight?v:0),100),n.rect(0,_,100,100-_+(r.connectBottom?v:0)),n.clip(),ni(n,l,u,f,m,19),sn(n,ze,c),n.beginPath(),n.rect(-.4,-.4,100.8,100.8),n.clip(),ni(n,l+c/2,u+c/2,f-c,m-c,19-c/2),Ps(n,a.main+"F3"),n.save(),n.clip(),!r.connectTop){const E=n.createRadialGradient(50,0,1,50,0,50);E.addColorStop(0,a.light),E.addColorStop(1,a.light+"00"),n.fillStyle=E,n.fillRect(0,0,100,50)}if(!r.connectBottom){const E=n.createRadialGradient(50,100,1,50,100,50);E.addColorStop(0,a.dark),E.addColorStop(1,a.dark+"00"),n.fillStyle=E,n.fillRect(0,50,100,50)}n.restore(),ni(n,l+3.6,u+3,f-7.2,m-11,15.5),sn(n,"#FFFFFF57",2.6);const M=n.createRadialGradient(50,49,2,50,49,45);M.addColorStop(0,"#FFFBE98C"),M.addColorStop(1,"#FFFFFF00"),mt(n,50,49,45,M),!r.connectTop&&!r.connectLeft&&(he(n,"M11 26 Q11 11 26 11 L37 11",null,"#FFFFFFEB",6.3),mt(n,46,11,2.7,wt)),r.connectBottom||(he(n,"M8 79 Q50 90 92 79 C83 95 17 95 8 79Z","#FFFFFF43"),r.connectRight||he(n,"M76 87 Q87 87 88 78",null,"#FFFFFF8C",3.8)),r.showRune!==!1&&ii(n,s,50,49,61),n.restore()}function Kr(n,e,t,i,s,r,a,c){if(!a.length||i<=0||s<=0)return;let o=1/0,l=1/0,u=-1/0,h=-1/0;for(const C of a)o=Math.min(o,C.dr),u=Math.max(u,C.dr),l=Math.min(l,C.dc),h=Math.max(h,C.dc);const d=h-l+1,f=u-o+1,m=(c?.iceCount??0)>0,v=+!!c?.hasKey+Number(m)+ +!!c?.axisLock,p=Math.min(i,s)*.065,_=Math.min(6.5,s*.235,i*.16),M=v?Math.min(_,i*.12,s/(2.2*v)):0,E=Math.max(p,M*2.1,c?.showCount?_*1.62:0),y=Math.min((i-E*2)/d,(s-p*2)/f),R=e+(i-d*y)/2,b=t+(s-f*y)/2,g=at[r];n.save(),n.lineJoin=n.lineCap="round";const S=Ge(n,0,0,0,y,g.light,g.main,g.dark);for(const C of a)n.save(),n.translate(R+(C.dc-l)*y,b+(C.dr-o)*y),Ut(n,.06*y,.06*y,y*.88,y*.88,y*.22,S,g.deep,Math.min(1.4,y*.12)),Ut(n,y*.17,y*.16,y*.45,y*.13,y*.07,"#FFFFFFD9"),n.restore();v&&(n.translate(e+M*1.06,t+M*1.06),n.scale(M,M),c?.hasKey&&(va(n,0,0,1),n.translate(0,2.1)),m&&(mt(n,0,0,.93,"#68DAFF","#166695",.14),he(n,"M0 -.69V.69M-.6 -.35L.6 .35M-.6 .35L.6 -.35",null,wt,.22),n.translate(0,2.1)),c?.axisLock&&(c.axisLock==="vertical"&&n.rotate(Math.PI/2),mt(n,0,0,.93,Ml,ze,.14),he(n,"M-.64 0H.64M-.32 -.32L-.64 0L-.32 .32M.32 -.32L.64 0L.32 .32",null,wt,.23))),n.restore(),c?.showCount&&Jt(n,String(a.length),e+i-_,t+s-_,1.56*_,wt,ze,1.55*_)}function Da(n,e,t,i,s){n.save(),n.translate(e,t),n.rotate(i),n.beginPath(),n.moveTo(0,0),n.lineTo(s*.35,3),n.lineTo(s*.61,-4),n.lineTo(s,2),n.moveTo(s*.35,3),n.lineTo(s*.44,12),n.lineTo(s*.59,17),sn(n,ze,5.2),sn(n,"#FFFDED",1.9),n.restore()}function Zu(n,e,t,i,s){s<=0||i<=0||(n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineCap=n.lineJoin="round",Ut(n,3,3,94,94,17,Ge(n,8,0,92,100,"#E3FDFFAB","#A0EFFF49","#86DEFF8C"),"#358EC2",4),Ut(n,7,7,86,86,13,"#00000000","#E2FFFFED",3.6),n.save(),n.clip(),he(n,"M0 6H62L22 17L7 55Z M102 1V64L84 24L64 5Z M4 97V56L19 83L44 96Z","#D9FBFFDD"),he(n,"M7 86L19 71L15 60L27 48M19 71L32 68M89 11L74 22L78 31L72 37",null,"#F5FFFFDF",2.6),he(n,"M13 41L43 11H54L11 54Z","#FFFFFF42"),Dn(n,82,17,12),Dn(n,16,78,8),n.restore(),mt(n,81,81,16.5,"#146298","#E9FFFF",3.4),Jt(n,String(s),81,81,20,wt,"#084872"),n.restore())}function Ku(n,e,t,i,s){n.save(),n.translate(e,t),s&&n.rotate(Math.PI/2),n.scale(i/100,i/100),n.lineJoin="round";for(const r of[-1,1]){const a=s?r*5:0;n.beginPath(),n.moveTo(47*r,a),n.lineTo(29*r,a-13),n.lineTo(32*r,a),n.lineTo(29*r,a+13),n.closePath(),Ps(n,"#FFF5DA",ze,3)}n.restore()}function va(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),n.lineCap=n.lineJoin="round",mt(n,0,1,47,Ge(n,0,-45,0,47,"#FFFCD1","#FFE374","#F39D29"),ze,6),mt(n,0,0,39,"#FFF7CB","#E59D34",3),n.rotate(Math.PI/4),n.beginPath(),n.arc(0,-16,13,0,Fs),n.moveTo(0,-3),n.lineTo(0,29),n.lineTo(13,29),n.moveTo(0,15),n.lineTo(10,15),sn(n,ze,16),sn(n,"#FFA51C",8.5),he(n,"M-9 -18 Q-6 -28 4 -26 M-1 1 V26",null,"#FFF899",3.5),n.restore())}function Sl(n,e,t,i){i<=0||(n.save(),n.translate(e,t),n.scale(i/50,i/50),he(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,ze,19),he(n,"M-23 0 V-17 C-23 -50 23 -50 23 -17 V0",null,Ge(n,-23,-29,23,0,"#FFF9D9","#FFC04A","#E29034"),10),Ut(n,-42,-10,84,56,15,Ge(n,0,-10,0,46,"#FFF0A6","#FFB73C","#D97727"),ze,6),Ut(n,-32,-3,30,6,3,"#FFFEDA"),mt(n,0,14,10,ze),Ut(n,-6,14,12,20,4,ze),n.restore())}function Al(n,e,t,i,s,r){const a=Math.min(r,i/6,s/6);if(a<=0)return;n.save(),n.translate(e,t),n.lineCap=n.lineJoin="round";const c=(o,l,u,h=0)=>{const d=o*a;ni(n,d,d+h*a,i-d*2,s-d*2,1.84*a-d),sn(n,u,a*l)};c(.5,1.06,"#9147263D",.42),c(.5,.98,ki,.2),c(.5,.8,Ge(n,0,0,0,s,vc,vl),.21),c(.5,1,ki),c(.5,.78,Ge(n,0,0,0,s,"#FFF1C7",aa,vc)),c(.77,.22,"#BE764461"),c(.69,.08,"#FFF9DEB5"),c(.21,.12,"#FFFBE4D9");for(let o=0;o<4;o++){n.save(),n.translate(o===1||o===2?i:0,o>=2?s:0),n.rotate(o*Math.PI/2);const l=(o%2?s:i)/a-4;n.translate(2*a,0),n.scale(a,a);for(let u=0;u+1.7<l;u+=5.4){const h=Math.min(l-u,4.6);n.beginPath(),n.moveTo(u,.49),n.bezierCurveTo(u+h*.34,.31,u+h*.38,.67,u+h,.44),n.moveTo(u+h*.32,.38),n.quadraticCurveTo(u+h*.49,.32,u+h*.77,.43),sn(n,"#AC633740",.052)}n.restore()}n.restore()}const vi=n=>"x"in n?n.x:n[0],Mi=n=>"y"in n?n.y:n[1];function Ba(n,e,t=1/0,i){const r=i?i.time*3:0,a=i?Math.max(i.width*.52,t/160):0,c=Math.ceil(-r);let o=0;const l=new Path2D;let u=vi(n[0]),h=Mi(n[0]),d=0;l.moveTo(u,h);function f(m,v){const p=Math.hypot(m-u,v-h);if(!p||d>=t)return;const _=Math.min(t-d,p),M=(m-u)/p,E=(v-h)/p;if(i){const{width:y,time:R,rings:b,foam:g}=i,S=(d+_)/a-r;for(;o<160&&c+o<=S;o++){const C=c+o,w=(r+C)*a-d,P=Math.sin(C*4.13+R*2)*y*.21,B=y*(.067+.026*Math.sin(C*1.46));if(d+w<B||d+w+B>t)continue;const L=u+M*w-E*P,N=h+E*w+M*P,k=C%3?g:b;k.moveTo(L+B,N),k.arc(L,N,B,0,Fs)}}u+=M*_,h+=E*_,d+=_,l.lineTo(u,h)}for(let m=1;m<n.length-1&&d<t;m++){const v=vi(n[m]),p=Mi(n[m]),_=vi(n[m-1])-v,M=Mi(n[m-1])-p,E=vi(n[m+1])-v,y=Mi(n[m+1])-p,R=Math.hypot(_,M),b=Math.hypot(E,y);if(!R||!b)continue;const g=Math.min(e,R/2,b/2);f(v+_*g/R,p+M*g/R);for(let S=1;S<=8&&d<t;S++){const C=S/8,w=(1-C)**2*g/R,P=C*C*g/b;f(v+_*w+E*P,p+M*w+y*P)}}return f(vi(n[n.length-1]),Mi(n[n.length-1])),{path:l,x:u,y:h,length:d}}function Sc(n,e,t,i){n.save(),n.translate(vi(e),Mi(e)),n.rotate(Math.atan2(Mi(t)-Mi(e),vi(t)-vi(e))),n.scale(i/20,i/20),Ut(n,-4.5,-12.7,10,25.4,4.1,Ge(n,0,-13,0,13,"#FFF1B9",aa,vl),ki,1.5),Ut(n,-2.4,-10.5,2,12.6,1,"#FFFBE6DE"),n.restore()}function pf(n,e,t,i){n.save(),n.translate(e,t),n.rotate(.095);const s=Math.max(.72,Math.min(1.35,i/19));n.scale(s,s),Ut(n,-29,-13,58,27,9,"#D87B27",ze,2),Ut(n,-28,-12,56,23.5,8,Ge(n,0,-12,0,11,"#FFF3A0","#FFD350","#FFB042")),Ut(n,-23,-10,20,2,1,"#FFFFDF"),Jt(n,"100%",0,-.4,14.8,wt,ze),n.restore()}function Ac(n,e,t,i,s,r=!1,a=0,c=!0){if(e.length<2||t<=0)return;const o=at[i],l=er(s),u=t*1.9,h=Ba(e,u);if(!h.length)return;n.save(),n.lineCap="butt",n.lineJoin="round";const d=(m,v,p)=>{n.lineWidth=t*p,n.strokeStyle=v,n.stroke(m)};if(d(h.path,"#31516EBD",1.12),d(h.path,"#DBF5FEAF",.96),d(h.path,"#8BB3CE77",.76),d(h.path,"#F4FCFFB8",.56),l>0){const m=new Path2D,v=new Path2D,p=Ba(e,u,h.length*l,{width:t,time:a,rings:m,foam:v});n.save(),n.globalAlpha*=r?.4:.93,d(p.path,o.dark,.81),d(p.path,o.main,.69),d(p.path,o.light+"91",.4),d(m,"#FFFCF3E8",.045),n.fillStyle="#FFFFFFD9",n.fill(v),l<1&&(mt(n,p.x,p.y,t*.35,o.light,o.dark,t*.04),mt(n,p.x-t*.12,p.y-t*.12,t*.09,wt)),n.restore()}n.save(),n.translate(-.24*t,-.24*t),d(h.path,"#FFFFFFC7",.105),n.translate(.55*t,.55*t),d(h.path,"#FFFFFF96",.05),n.restore();const f=e.length-1;if(Sc(n,e[0],e[1],t),Sc(n,e[f],e[f-1],t),r||c&&l===1){const m=Ba(e,u,h.length/2);r?Sl(n,m.x,m.y,Math.max(10,t*.85)):pf(n,m.x,m.y,t)}n.restore()}function mf(n,e){n.save(),n.scale(52/64,1),tt(n,0,16,32,13.3,"#93471738"),tt(n,0,13,31.2,14.8,Ge(n,-30,13,30,13,e.dark,e.main,e.dark),ze,1.6),tt(n,0,9.6,31.2,14.2,Ge(n,0,-4,0,24,e.main,e.light,e.main),e.deep,1.3),tt(n,0,8.8,26.6,11.4,Ge(n,0,5,0,21,e.deep,e.dark),e.dark),he(n,"M-28 12 Q-24 19 -10 20.8 M-6 21.3 L-3 21.5",null,"#FFFFFFAB",1.5),n.restore()}function gf(n,e,t,i){if(he(n,"M-10 1 Q-8 13 -14 26 L14 26 Q8 13 10 1Z",Ge(n,-12,0,12,0,e.light,e.light+"B8",e.dark),ze,1.45),t>0){const s=23*(1-t);n.save(),ni(n,-9,s,18,24-s,2),n.clip(),n.fillStyle=Ge(n,-9,0,9,0,e.light,e.main,e.dark),n.fillRect(-9,s,18,24),tt(n,0,s+1.5,9,1.5,"#FFFFFF91");for(let r=0;r<5;r++)mt(n,4.6*Math.sin(r*7.9),22-(r*4.8+i*14)%22,.74,"#FFFFFFC4");n.restore()}he(n,"M-6 4 Q-5 10 -7 17",null,"#FFFFFFB8",2.2)}function _f(n,e,t){tt(n,0,1.6,12.4,5.2,e.dark,ze,1.4),tt(n,0,0,12.2,4.9,Ge(n,0,-5,0,5,e.light,e.main),ze,1.15),tt(n,0,0,8.1,2.8,Ge(n,0,-2,0,3,e.deep,e.dark),e.deep,.85),he(n,"M-10 0 Q-9 -3 -3 -3.4",null,"#FFFFFFE3",1.2),t>0&&(n.globalAlpha*=t,tt(n,0,-.7,7.6,4.8,Ge(n,0,-5,0,4,wt,e.light,e.main)),Dn(n,-6,-4,4.1),Dn(n,7,-7,2.5))}function Is(n,e,t,i){for(const s of[-1,1]){const r=e*s;tt(n,r,t,i,i*1.19,"#38212B"),tt(n,r,t+i*.61,i*.68,i*.34,"#865047"),mt(n,r-i*.28,t-i*.46,i*.39,wt),mt(n,r+i*.38,t+i*.32,i*.16,"#FFF6CF")}}function Ns(n,e,t,i,s="#FF8D98"){for(const r of[-1,1])tt(n,e*r,t,4.1+i,2.55+i,s,void 0,1,r*-.12),tt(n,e*r-1.4,t-.85,1.1,.52,"#FFF7E5AB")}function vf(n,e,t){for(const i of[-1,1]){if(n.save(),n.scale(i,1),e==="red")he(n,"M6 -17 Q14 -28 20 -27 Q25 -26 21 -5Z",Ge(n,11,-28,18,-7,"#FFADAD","#FF5465"),ze,1.5),he(n,"M12 -18 Q18 -25 19 -23 Q21 -22 19 -13Z","#FFB0BD","#CC374F",.9);else if(e==="purple")he(n,"M6 -16 Q11 -28 22 -33 Q25 -34 24 -20 L21 -5Z",Ge(n,10,-28,20,-10,"#B976FB","#8541D3"),ze,1.55),he(n,"M13 -26 Q18 -31 22 -32 Q24 -32 23 -22 L20 -25 L18 -23Z","#4C1D95"),he(n,"M10 -16 Q14 -23 20 -25 Q21 -20 19 -11Z","#FFF0D4","#713184",1),he(n,"M14 -16 Q16 -21 19 -22 L17 -15Z","#FFB49A");else{const s=Math.max(0,Math.cos(t)*i*.46-Math.sin(t)*.888)**10;n.translate(9,-13),n.rotate(s*(.42-Math.cos(t)*i)*2),n.scale(1,1-Math.sqrt(s)*.44),n.translate(-9,13),tt(n,12.4,-24.3,6.65,14.6,Ge(n,10,-37,14,-14,"#FFE893","#FFB032"),ze,1.5,.25),tt(n,12.7,-25.1,3.45,10.3,"#FF99A8","#DD6555",.72,.25),tt(n,11.8,-30.7,.86,2.4,"#FFE0CA",void 0,1,.25)}n.restore()}}const Mf={red:["#FFB6AF","#FF727D","#E63B54"],green:["#D5F986","#8ED947","#459B43"],blue:["#ADDFFF","#599FF6","#3064CE"],amber:["#FFF3AC","#FFCA52","#F79023"],purple:["#E7C8FF","#A66AF0","#7231C9"]};function Sf(n,e,t,i,s){(e==="red"||e==="amber"||e==="purple")&&vf(n,e,s);const r=n.createRadialGradient(-8,-15,1.4,-3,-7,28),[a,c,o]=Mf[e];r.addColorStop(0,a),r.addColorStop(.68,c),r.addColorStop(1,o);let l="M-24 1 C-24 -13 -14 -22 0 -22 C14 -22 24 -13 24 1 C24 23 -24 23 -24 1Z";switch(e==="green"&&(l="M-22 -9 C-26 -23 -16 -31 -6 -21 Q0 -22 6 -21 C16 -31 26 -23 22 -9 C34 26 -34 26 -22 -9Z"),e==="purple"&&(l="M-21 -5 C-19 -28 19 -28 21 -5 L26 -7 Q26 -2 22 1 L27 2 Q23 8 17 9 Q0 24 -17 9 Q-23 8 -27 2 L-22 1 Q-26 -2 -26 -7Z"),he(n,l,r,ze,1.55),he(n,"M-17 9 Q-4 19 12 12 Q-4 22 -17 9Z","#FFFFFF31"),e){case"red":he(n,"M-1 -22 Q-6 -29 -3 -30 Q0 -31 2 -23 Q9 -25 10 -21 Q8 -19 4 -20 Q7 -14 3 -15 L0 -18 Q-4 -14 -6 -15 Q-8 -16 -5 -20 Q-11 -18 -10 -21 Q-8 -24 -1 -22Z",Ge(n,0,-28,0,-16,"#D7F567","#61BD37"),"#3D5427",1.3);for(const u of[-1,1])tt(n,u*12.2,-12,.78,1.4,"#FFEDC8",void 0,1,-.4*u),tt(n,u*17.7,-8,.72,1.3,"#FFE7C3",void 0,1,-.25*u);Ns(n,13,1.6,t,"#F64465"),i?Is(n,8.7,-4.6,3.05):he(n,"M-13 -3 Q-9 -9 -5 -3 M5 -3 Q9 -9 13 -3",null,ze,2.15),he(n,"M-6 1 Q-4 6 0 2 Q4 6 6 1 M0 2 V0 M-17 1 L-24 -1 M-17 4 L-23 6 M17 1 L24 -1 M17 4 L23 6",null,ze,1.36),he(n,"M-2.6 -1.2 Q0 -3 2.6 -1.2 Q0 3 -2.6 -1.2Z",ze);break;case"green":tt(n,0,9.6,12.4,6.15,Ge(n,0,3,0,16,"#F3F8A7","#C9E269"));for(const u of[-1,1])mt(n,13.8*u,-15.6,6.9,"#FFFEEC","#47752B",1.1),mt(n,2.3*u,-7.7,.75,"#406227");Is(n,13.5,-15.8,4.15),Ns(n,15.5,-2.2,t),he(n,"M-10 -3 Q0 5.4 10 -3",null,ze,1.65);break;case"blue":he(n,"M-9 -18 Q-15 -29 -4 -23 Q-1 -32 4 -23 Q14 -30 8 -18 Q0 -21 -9 -18Z",Ge(n,0,-27,0,-17,"#80C5FF","#3375DD"),"#223F80",1.45),Is(n,10.5,-5.2,3.15),Ns(n,15,1.7,t),he(n,"M-10 3 Q0 15 10 3Z","#FF8A22",ze,1.3),he(n,"M-10 2 Q-5 0 -3 -2 Q0 -4 3 -2 Q5 0 10 2 Q12 6 0 5 Q-12 6 -10 2Z",Ge(n,0,-3,0,5,"#FFF19B","#FFB220"),ze,1.25),he(n,"M-4 1 Q-2 -1 0 -1",null,"#FFFBE0",1.1);break;case"amber":Is(n,10,-5,3.35),Ns(n,15,2.6,t),tt(n,0,3.9,8.9,5.65,"#FFF3D4"),he(n,"M-4 3 Q-2 7 0 3 Q2 7 4 3 M0 3 V1",null,ze,1.25),he(n,"M-2.8 -.5 Q0 -2.4 2.8 -.5 Q2 2 0 2.4 Q-2 2 -2.8 -.5Z","#FC8493","#AC5050",.9);break;case"purple":he(n,"M-24 2 L-19 2 L-22 -3 Q-12 -2 -6 2 Q0 -2 6 2 Q12 -2 22 -3 L19 2 L24 2 Q18 8 15 8 Q0 21 -15 8 Q-18 8 -24 2Z",Ge(n,0,-2,0,15,"#FFFDF1","#FFDEA9")),Ns(n,15.8,2.2,t,"#FF98AB"),Is(n,9.3,-5.4,3.55),he(n,"M-5 5 Q-2.5 9 0 5 Q2.5 9 5 5 M0 5 V3",null,ze,1.4),he(n,"M-3.5 1 C-4 -2 4 -2 3.5 1 Q0 7 -3.5 1Z","#341735"),tt(n,-1.1,.4,1.18,.62,wt),ii(n,"purple",0,-17.5,14);break}e!=="green"&&(tt(n,-14.6,-12.2,2.7,1.13,"#FFFFFF9C",void 0,1,-.73),mt(n,-18,-9,.92,"#FFFFFFA1"))}function Qu(n,e,t,i,s,r,a={}){if(i<=0)return;const c=at[r],o=er(a.chargeProgress??(a.state==="charging"?0:1)),l=er(a.recoil??0),u=er(a.mergePulse??0),h=u*Math.cos((1-u)*Fs*1.4),d=a.pulseTime??0,f=Math.sin(d*3.2),v=a.state==="waiting"&&a.crowded?Math.sin(d*7.6):0,p=40-6*l,_=a.state==="firing";if(n.save(),n.translate(e,t),n.scale(i,i),n.lineJoin=n.lineCap="round",u>0){n.save(),n.globalAlpha*=u;const M=31+14*(1-u),E=n.createRadialGradient(0,-3,14,0,-3,M+6);E.addColorStop(0,c.glow),E.addColorStop(.7,"#FFF2A4"),E.addColorStop(1,"#FFBE3800"),mt(n,0,-3,M+6,E),mt(n,0,-3,M,"#00000000","#FFB329",4),sn(n,"#FFFDEA",2.2),Dn(n,-M*.9,-M*.44-3,8),Dn(n,M*.96,M*.28-3,6),n.restore()}mf(n,c),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-p),gf(n,c,o,d),n.restore(),n.save(),n.translate(0,16),n.rotate(v*.065),n.scale(1+.14*l-.014*f+.12*h,1-.18*l+.031*f+.16*h),n.translate(0,-16),Sf(n,r,l,_,s),n.restore(),n.save(),n.rotate(s+Math.PI/2),n.translate(0,-p),_f(n,c,_?l:0),n.restore(),a.state==="waiting"&&(n.save(),n.translate(Math.cos(s)>0?-24:24,-17-2*v),he(n,"M0 -7 C-1 -4 -5 0 -4 3 C-3 8 4 7 4 2 Q4 -1 0 -7Z",Ge(n,0,-6,0,6,"#DDFBFF","#40B6FF"),"#265D9C",1.1),tt(n,-1.5,1.9,.85,1.7,wt),n.restore()),a.ammo!==void 0&&ff(n,19.6,15.8,9.5,a.ammo),n.restore()}function Di(n,e,t,i,s,r={}){if(i<=0)return;const a=at[s],c=r.exposed!==!1;n.save(),n.translate(e,t),n.scale(i/100,i/100),n.lineJoin=n.lineCap="round";const o="M-48 -22 L0 -47 L48 -22 V21 Q48 25 43 28 L4 48 Q0 50 -4 48 L-43 28 Q-48 25 -48 21Z",l="M-46 -27 L-4 -48 Q0 -50 4 -48 L46 -27 Q50 -24 46 -21 L4 1 Q0 3 -4 1 L-46 -21 Q-50 -24 -46 -27Z";he(n,o,c?Ge(n,-34,-16,-28,44,a.light,a.main,a.main):a.dark),he(n,"M0 0 L48 -24 V21 Q48 25 43 28 L4 48 L0 49Z",c?Ge(n,0,0,28,42,a.main,a.dark):Ge(n,0,0,44,36,a.dark,a.deep)),he(n,o,null,a.deep,3.6),he(n,l,c?Ge(n,-30,-46,29,-4,"#FFF7DC",a.light,a.main):Ge(n,0,-48,0,0,a.dark,a.main),a.deep,3),c?(he(n,"M-44 -16 L-15 -1 L-41 21Z M4 6 L42 -14 L8 28Z","#FFFFFF2F"),he(n,"M-45 -21 L0 2 L45 -21 M0 2 V45",null,"#FFFCE691",3.4),he(n,"M-35 -26 L-4 -42 Q0 -44 5 -42 L10 -39",null,"#FFFDF1E0",4.3),he(n,"M-43 10 V-9",null,"#FFFFFF83",3.4),Dn(n,-27,-29,10),mt(n,-12,-29,2.1,wt)):(he(n,"M-46 -21 L0 2 L46 -21 M0 2 V46",null,a.deep,4.8),he(n,o,"#56312934")),r.cracked&&(Da(n,-44,-6,.49,48),Da(n,0,18,-.57,46),Da(n,0,18,1.21,23)),n.restore()}const Ia=[[{dr:0,dc:0},{dr:0,dc:1}],[{dr:0,dc:0},{dr:1,dc:0},{dr:1,dc:1}],[{dr:0,dc:0},{dr:0,dc:1},{dr:0,dc:2},{dr:1,dc:1}]];function Na(n,e,t,i=!1){n.save(),n.translate(e,t),i&&n.rotate(Math.PI/2),he(n,"M-10 -3H0V-7L10 0L0 7V3H-10Z","#FFD744","#AD531E",1.7),he(n,"M-8 -1H2",null,"#FFFFDB",1.5),n.restore()}function Af(n){_i(n,0,-28,25,"blue"),Zu(n,0,-28,25,2),va(n,34,-21,10),Sl(n,44,-11,10),_i(n,54,-27,23,"green",{showRune:!1}),Ku(n,65.5,-15.5,23,!1),he(n,"M61 -15.5H70",null,wt,2),mt(n,12,15,11.6,"#139DE0","#19588C",1.4),he(n,"M10 8L4 13L10 18V15H14Q19 15 17 21Q23 12 14 11H10Z",wt,wt,1),mt(n,39,15,11.6,"#FF9732","#BC5114",1.4),he(n,"M39 5C40 10 30 14 33 20C38 29 51 20 43 11L42 15Q42 8 39 5Z","#FFEE70","#CB4A1A",1),he(n,"M39 15Q33 23 39 23Q45 23 39 15Z",wt),mt(n,66,15,11.6,"#A959EB","#672C90",1.4),he(n,"M63 18A6 6 0 1 1 69 18V20H63Z","#FFEE73",ze,1),he(n,"M64 22H68M58 13H57M74 13H75M66 6V5",null,wt,1.8),mt(n,64,11,1.5,wt)}function xf(n,e){n.save(),n.lineJoin=n.lineCap="round";const t=at.red;if(e===0){for(let i=0;i<3;i++)_i(n,-67+i*26,-34,26,"red",{connectLeft:i>0,connectRight:i<2});Na(n,24,-21),Ut(n,43,-42,14,42,5,Ge(n,43,0,57,0,t.light,t.main,t.dark),t.deep,2),mt(n,50,-21,12,"#FFF7E4",t.deep,1.7),ii(n,"red",50,-21,20),Jt(n,"=",-57,19,21,ze);for(let i=0;i<3;i++)ii(n,"red",-33+i*24,19,26);Ut(n,30,7,36,25,9,Ge(n,30,7,30,32,"#FFF9B6","#FFBE38"),ze,1.8),Jt(n,"+3",48,19,16,ze)}else if(e===1){const i=-Math.PI/2,s=52*Math.PI/180;n.beginPath(),n.moveTo(0,24),n.arc(0,24,49,i-s,i+s),n.closePath(),Ps(n,"#FFDC564D","#ECB553",1.5),n.beginPath(),n.arc(0,24,49,i-s,i+s),sn(n,"#DA751E",7),sn(n,"#FFE858",4);for(const r of[-1,1])Di(n,r*56,-19,25,"blue",{exposed:!1});Di(n,0,-30,33,"red"),he(n,"M0 -4V-24",null,t.main,7),he(n,"M0 -4V-24",null,wt,3),Dn(n,0,-22,10),Qu(n,0,24,.73,i,"red",{state:"firing",ammo:6,mergePulse:.77}),ii(n,"red",-59,9,21),Jt(n,"+3",-57,29,14,wt,t.deep),Na(n,-33,19),Jt(n,"±52°",49,16,15,ze)}else if(e===2)Ut(n,-72,-39,144,30,10,"#FFF9DE",ki,1.8),Jt(n,"NEXT",-46,-24,13,ze),Kr(n,-20,-36,29,24,"red",Ia[0]),Kr(n,11,-36,26,24,"purple",Ia[1]),Kr(n,39,-36,30,24,"green",Ia[2]),Na(n,-6,2,!0),Ut(n,-66,12,123,31,8,aa,ki,1.6),_i(n,-62,16,23,"amber"),_i(n,30,16,23,"blue"),Ut(n,-32,13,52,29,7,"#FFF7A0","#FFA512",2),_i(n,-29,16,23,"red",{connectRight:!0}),_i(n,-6,16,23,"red",{connectLeft:!0}),he(n,"M-34 0L-31 7M-45 6L-39 10M22 0L19 7M33 6L27 10",null,"#F59414",3.2),Dn(n,-31,15,8),Dn(n,19,16,10);else if(e===3){tt(n,-40,17,35,13,vl,ki,1.5),tt(n,-40,12,35,13,aa,ki,1.5),Di(n,-40,-30,23,"purple");for(const s of[-1,1])Di(n,-40+s*12,-18,24,s<0?"green":"blue"),Di(n,-40+s*12,-1,24,"amber");Di(n,-40,-10,24,"red"),Di(n,-40,7,24,"purple");const i="M-72 12Q-40 33 -8 12";he(n,i,null,"#AC5022",6),he(n,i,null,"#FFE250",3.3),he(n,"M-64 11L-77 8L-72 21Z M-16 11L-3 8L-8 21Z","#FFE250","#AC5022",1.5),Jt(n,"360°",-40,37,13,ze),Af(n)}n.restore()}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const xl="188",yf=0,xc=1,Ef=2,Qr=1,bf=2,Zs=3,Wi=0,nn=1,Qn=2,_s=0,tr=1,yc=2,Ec=3,bc=4,Rf=5,hs=100,Tf=101,wf=102,Cf=103,Ff=104,Pf=200,Lf=201,Df=202,Bf=203,$u=204,Ju=205,If=206,Nf=207,Uf=208,Of=209,Gf=210,kf=211,zf=212,Hf=213,Vf=214,So=0,Ao=1,xo=2,ar=3,yo=4,Eo=5,bo=6,Ro=7,ju=0,Wf=1,Xf=2,si=0,eh=1,th=2,nh=3,ih=4,sh=5,rh=6,ah=7,oh=300,wi=301,Xi=302,$r=303,Jr=304,To=1e3,ei=1001,wo=1002,Tt=1003,Ua=1004,Rc=1005,tn=1006,qf=1007,As=1008,un=1009,lh=1010,ch=1011,or=1012,yl=1013,Vn=1014,Mn=1015,Wn=1016,El=1017,bl=1018,xs=1020,uh=35902,hh=35899,dh=1021,fh=1022,zn=1023,oi=1026,$n=1027,Rl=1028,Tl=1029,qi=1030,wl=1031,Cl=1033,jr=33776,ea=33777,ta=33778,na=33779,Co=35840,Fo=35841,Po=35842,Lo=35843,Do=36196,Bo=37492,Io=37496,No=37488,Uo=37489,oa=37490,Oo=37491,Go=37808,ko=37809,zo=37810,Ho=37811,Vo=37812,Wo=37813,Xo=37814,qo=37815,Yo=37816,Zo=37817,Ko=37818,Qo=37819,$o=37820,Jo=37821,jo=36492,el=36494,tl=36495,nl=36283,il=36284,la=36285,sl=36286,Yf=3200,rl=0,Zf=1,Si="",ln="srgb",ca="srgb-linear",ua="linear",ct="srgb",Oa=7680,Kf=519,Qf=512,$f=513,Jf=514,ph=515,jf=516,ep=517,mh=518,gh=519,tp=35044,Tc=35048,wc="300 es",Ln=2e3,lr=2001;function np(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ha(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function ip(){const n=ha("canvas");return n.style.display="block",n}const Cc={};function Fc(...n){const e="THREE."+n.shift();console.log(e,...n)}function _h(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ne(...n){n=_h(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function rt(...n){n=_h(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ti(...n){const e=n.join(" ");e in Cc||(Cc[e]=!0,Ne(...n))}function sp(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}const rp={[So]:So,[xo]:bo,[yo]:yo,[ar]:Eo,[Ao]:Ao,[bo]:xo,[Ro]:Ro,[Eo]:ar};class Zi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const s=i[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Yt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ga=Math.PI/180,al=180/Math.PI;function hr(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Yt[n&255]+Yt[n>>8&255]+Yt[n>>16&255]+Yt[n>>24&255]+"-"+Yt[e&255]+Yt[e>>8&255]+"-"+Yt[e>>16&15|64]+Yt[e>>24&255]+"-"+Yt[t&63|128]+Yt[t>>8&255]+"-"+Yt[t>>16&255]+Yt[t>>24&255]+Yt[i&255]+Yt[i>>8&255]+Yt[i>>16&255]+Yt[i>>24&255]).toLowerCase()}function Qe(n,e,t){return Math.max(e,Math.min(t,n))}function ap(n,e){return(n%e+e)%e}function ka(n,e,t){return(1-t)*n+t*e}function ol(n){return Math.pow(2,Math.floor(Math.log2(n)))}function Fl(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function op(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=Fl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function lp(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;const t=Fl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}const Jl=class Jl{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Qe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Jl.prototype.isVector2=!0;let We=Jl;class Ki{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,c){let o=i[s+0],l=i[s+1],u=i[s+2],h=i[s+3],d=r[a+0],f=r[a+1],m=r[a+2],v=r[a+3];if(h!==v||o!==d||l!==f||u!==m){let p=o*d+l*f+u*m+h*v;p<0&&(d=-d,f=-f,m=-m,v=-v,p=-p);let _=1-c;if(p<.9995){const M=Math.acos(p),E=Math.sin(M);_=Math.sin(_*M)/E,c=Math.sin(c*M)/E,o=o*_+d*c,l=l*_+f*c,u=u*_+m*c,h=h*_+v*c}else{o=o*_+d*c,l=l*_+f*c,u=u*_+m*c,h=h*_+v*c;const M=1/Math.sqrt(o*o+l*l+u*u+h*h);o*=M,l*=M,u*=M,h*=M}}e[t]=o,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){const c=i[s],o=i[s+1],l=i[s+2],u=i[s+3],h=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return e[t]=c*m+u*h+o*f-l*d,e[t+1]=o*m+u*d+l*h-c*f,e[t+2]=l*m+u*f+c*d-o*h,e[t+3]=u*m-c*h-o*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,a=e._order,c=Math.cos,o=Math.sin,l=c(i/2),u=c(s/2),h=c(r/2),d=o(i/2),f=o(s/2),m=o(r/2);switch(a){case"XYZ":this._x=d*u*h+l*f*m,this._y=l*f*h-d*u*m,this._z=l*u*m+d*f*h,this._w=l*u*h-d*f*m;break;case"YXZ":this._x=d*u*h+l*f*m,this._y=l*f*h-d*u*m,this._z=l*u*m-d*f*h,this._w=l*u*h+d*f*m;break;case"ZXY":this._x=d*u*h-l*f*m,this._y=l*f*h+d*u*m,this._z=l*u*m+d*f*h,this._w=l*u*h-d*f*m;break;case"ZYX":this._x=d*u*h-l*f*m,this._y=l*f*h+d*u*m,this._z=l*u*m-d*f*h,this._w=l*u*h+d*f*m;break;case"YZX":this._x=d*u*h+l*f*m,this._y=l*f*h+d*u*m,this._z=l*u*m-d*f*h,this._w=l*u*h-d*f*m;break;case"XZY":this._x=d*u*h-l*f*m,this._y=l*f*h-d*u*m,this._z=l*u*m+d*f*h,this._w=l*u*h+d*f*m;break;default:Ne("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],c=t[5],o=t[9],l=t[2],u=t[6],h=t[10],d=i+c+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-o)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(i>c&&i>h){const f=2*Math.sqrt(1+i-c-h);this._w=(u-o)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(c>h){const f=2*Math.sqrt(1+c-i-h);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(o+u)/f}else{const f=2*Math.sqrt(1+h-i-c);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(o+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,a=e._w,c=t._x,o=t._y,l=t._z,u=t._w;return this._x=i*u+a*c+s*l-r*o,this._y=s*u+a*o+r*c-i*l,this._z=r*u+a*l+i*o-s*c,this._w=a*u-i*c-s*o-r*l,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,c=this.dot(e);c<0&&(i=-i,s=-s,r=-r,a=-a,c=-c);let o=1-t;if(c<.9995){const l=Math.acos(c),u=Math.sin(l);o=Math.sin(o*l)/u,t=Math.sin(t*l)/u,this._x=this._x*o+i*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this._onChangeCallback()}else this._x=this._x*o+i*t,this._y=this._y*o+s*t,this._z=this._z*o+r*t,this._w=this._w*o+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const jl=class jl{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Pc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Pc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,c=e.z,o=e.w,l=2*(a*s-c*i),u=2*(c*t-r*s),h=2*(r*i-a*t);return this.x=t+o*l+a*h-c*u,this.y=i+o*u+c*l-r*h,this.z=s+o*h+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,a=t.x,c=t.y,o=t.z;return this.x=s*o-r*c,this.y=r*a-i*o,this.z=i*c-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return za.copy(this).projectOnVector(e),this.sub(za)}reflect(e){return this.sub(za.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Qe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};jl.prototype.isVector3=!0;let z=jl;const za=new z,Pc=new Ki,ec=class ec{constructor(e,t,i,s,r,a,c,o,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,c,o,l)}set(e,t,i,s,r,a,c,o,l){const u=this.elements;return u[0]=e,u[1]=s,u[2]=c,u[3]=t,u[4]=r,u[5]=o,u[6]=i,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],c=i[3],o=i[6],l=i[1],u=i[4],h=i[7],d=i[2],f=i[5],m=i[8],v=s[0],p=s[3],_=s[6],M=s[1],E=s[4],y=s[7],R=s[2],b=s[5],g=s[8];return r[0]=a*v+c*M+o*R,r[3]=a*p+c*E+o*b,r[6]=a*_+c*y+o*g,r[1]=l*v+u*M+h*R,r[4]=l*p+u*E+h*b,r[7]=l*_+u*y+h*g,r[2]=d*v+f*M+m*R,r[5]=d*p+f*E+m*b,r[8]=d*_+f*y+m*g,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],o=e[6],l=e[7],u=e[8];return t*a*u-t*c*l-i*r*u+i*c*o+s*r*l-s*a*o}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],o=e[6],l=e[7],u=e[8],h=u*a-c*l,d=c*o-u*r,f=l*r-a*o,m=t*h+i*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/m;return e[0]=h*v,e[1]=(s*l-u*i)*v,e[2]=(c*i-s*a)*v,e[3]=d*v,e[4]=(u*t-s*o)*v,e[5]=(s*r-c*t)*v,e[6]=f*v,e[7]=(i*o-l*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,c){const o=Math.cos(r),l=Math.sin(r);return this.set(i*o,i*l,-i*(o*a+l*c)+a+e,-s*l,s*o,-s*(-l*a+o*c)+c+t,0,0,1),this}scale(e,t){return ti("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ha.makeScale(e,t)),this}rotate(e){return ti("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ha.makeRotation(-e)),this}translate(e,t){return ti("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ha.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};ec.prototype.isMatrix3=!0;let Ie=ec;const Ha=new Ie,Lc=new Ie().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dc=new Ie().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function cp(){const n={enabled:!0,workingColorSpace:ca,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ct&&(s.r=ri(s.r),s.g=ri(s.g),s.b=ri(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ct&&(s.r=vs(s.r),s.g=vs(s.g),s.b=vs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Si?ua:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ca]:{primaries:e,whitePoint:i,transfer:ua,toXYZ:Lc,fromXYZ:Dc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:e,whitePoint:i,transfer:ct,toXYZ:Lc,fromXYZ:Dc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}}),n}const Je=cp();function ri(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function vs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let $i;class up{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{$i===void 0&&($i=ha("canvas")),$i.width=e.width,$i.height=e.height;const s=$i.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=$i}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=ha("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ri(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(ri(t[i]/255)*255):t[i]=ri(t[i]);return{data:t,width:e.width,height:e.height}}else return Ne("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let hp=0;class Pl{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=hr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,c=s.length;a<c;a++)s[a].isDataTexture?r.push(Va(s[a].image)):r.push(Va(s[a]))}else r=Va(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function Va(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?up.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ne("Texture: Unable to serialize Texture."),{})}let dp=0;const Wa=new z;class Kt extends Zi{constructor(e=Kt.DEFAULT_IMAGE,t=Kt.DEFAULT_MAPPING,i=ei,s=ei,r=tn,a=As,c=zn,o=un,l=Kt.DEFAULT_ANISOTROPY,u=Si){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=hr(),this.name="",this.source=new Pl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=c,this.internalFormat=null,this.type=o,this.offset=new We(0,0),this.repeat=new We(1,1),this.center=new We(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ie,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Wa).x}get height(){return this.source.getSize(Wa).y}get depth(){return this.source.getSize(Wa).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Ne(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ne(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==oh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case To:e.x=e.x-Math.floor(e.x);break;case ei:e.x=e.x<0?0:1;break;case wo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case To:e.y=e.y-Math.floor(e.y);break;case ei:e.y=e.y<0?0:1;break;case wo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Kt.DEFAULT_IMAGE=null;Kt.DEFAULT_MAPPING=oh;Kt.DEFAULT_ANISOTROPY=1;const tc=class tc{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=Qe(e.w,-1,1);this.w=2*Math.acos(t);const i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const o=e.elements,l=o[0],u=o[4],h=o[8],d=o[1],f=o[5],m=o[9],v=o[2],p=o[6],_=o[10];if(Math.abs(u-d)<.01&&Math.abs(h-v)<.01&&Math.abs(m-p)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+v)<.1&&Math.abs(m+p)<.1&&Math.abs(l+f+_-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(l+1)/2,y=(f+1)/2,R=(_+1)/2,b=(u+d)/4,g=(h+v)/4,S=(m+p)/4;return E>y&&E>R?E<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(E),s=b/i,r=g/i):y>R?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=b/s,r=S/s):R<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),i=g/r,s=S/r),this.set(i,s,r,t),this}let M=Math.sqrt((p-m)*(p-m)+(h-v)*(h-v)+(d-u)*(d-u));return Math.abs(M)<.001&&(M=1),this.x=(p-m)/M,this.y=(h-v)/M,this.z=(d-u)/M,this.w=Math.acos((l+f+_-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};tc.prototype.isVector4=!0;let _t=tc;class fp extends Zi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t),this.textures=[];const s=i.count;for(let r=0;r<s;r++)this.textures[r]=new Kt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){const c=this.textures[r],o=c.images?c.images[0]:c.image;o.width=e,o.height=t,o.depth=i,c.isData3DTexture!==!0&&(c.isArrayTexture=o.depth>1)}const s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Pl(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Hn extends fp{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class vh extends Kt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Tt,this.minFilter=Tt,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class pp extends Kt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Tt,this.minFilter=Tt,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const _a=class _a{constructor(e,t,i,s,r,a,c,o,l,u,h,d,f,m,v,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,c,o,l,u,h,d,f,m,v,p)}set(e,t,i,s,r,a,c,o,l,u,h,d,f,m,v,p){const _=this.elements;return _[0]=e,_[4]=t,_[8]=i,_[12]=s,_[1]=r,_[5]=a,_[9]=c,_[13]=o,_[2]=l,_[6]=u,_[10]=h,_[14]=d,_[3]=f,_[7]=m,_[11]=v,_[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new _a().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,s=1/Ji.setFromMatrixColumn(e,0).length(),r=1/Ji.setFromMatrixColumn(e,1).length(),a=1/Ji.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),c=Math.sin(i),o=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const d=a*u,f=a*h,m=c*u,v=c*h;t[0]=o*u,t[4]=-o*h,t[8]=l,t[1]=f+m*l,t[5]=d-v*l,t[9]=-c*o,t[2]=v-d*l,t[6]=m+f*l,t[10]=a*o}else if(e.order==="YXZ"){const d=o*u,f=o*h,m=l*u,v=l*h;t[0]=d+v*c,t[4]=m*c-f,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-c,t[2]=f*c-m,t[6]=v+d*c,t[10]=a*o}else if(e.order==="ZXY"){const d=o*u,f=o*h,m=l*u,v=l*h;t[0]=d-v*c,t[4]=-a*h,t[8]=m+f*c,t[1]=f+m*c,t[5]=a*u,t[9]=v-d*c,t[2]=-a*l,t[6]=c,t[10]=a*o}else if(e.order==="ZYX"){const d=a*u,f=a*h,m=c*u,v=c*h;t[0]=o*u,t[4]=m*l-f,t[8]=d*l+v,t[1]=o*h,t[5]=v*l+d,t[9]=f*l-m,t[2]=-l,t[6]=c*o,t[10]=a*o}else if(e.order==="YZX"){const d=a*o,f=a*l,m=c*o,v=c*l;t[0]=o*u,t[4]=v-d*h,t[8]=m*h+f,t[1]=h,t[5]=a*u,t[9]=-c*u,t[2]=-l*u,t[6]=f*h+m,t[10]=d-v*h}else if(e.order==="XZY"){const d=a*o,f=a*l,m=c*o,v=c*l;t[0]=o*u,t[4]=-h,t[8]=l*u,t[1]=d*h+v,t[5]=a*u,t[9]=f*h-m,t[2]=m*h-f,t[6]=c*u,t[10]=v*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(mp,e,gp)}lookAt(e,t,i){const s=this.elements;return an.subVectors(e,t),an.lengthSq()===0&&(an.z=1),an.normalize(),hi.crossVectors(i,an),hi.lengthSq()===0&&(Math.abs(i.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),hi.crossVectors(i,an)),hi.normalize(),Mr.crossVectors(an,hi),s[0]=hi.x,s[4]=Mr.x,s[8]=an.x,s[1]=hi.y,s[5]=Mr.y,s[9]=an.y,s[2]=hi.z,s[6]=Mr.z,s[10]=an.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,a=i[0],c=i[4],o=i[8],l=i[12],u=i[1],h=i[5],d=i[9],f=i[13],m=i[2],v=i[6],p=i[10],_=i[14],M=i[3],E=i[7],y=i[11],R=i[15],b=s[0],g=s[4],S=s[8],C=s[12],w=s[1],P=s[5],B=s[9],L=s[13],N=s[2],k=s[6],Q=s[10],U=s[14],J=s[3],X=s[7],j=s[11],me=s[15];return r[0]=a*b+c*w+o*N+l*J,r[4]=a*g+c*P+o*k+l*X,r[8]=a*S+c*B+o*Q+l*j,r[12]=a*C+c*L+o*U+l*me,r[1]=u*b+h*w+d*N+f*J,r[5]=u*g+h*P+d*k+f*X,r[9]=u*S+h*B+d*Q+f*j,r[13]=u*C+h*L+d*U+f*me,r[2]=m*b+v*w+p*N+_*J,r[6]=m*g+v*P+p*k+_*X,r[10]=m*S+v*B+p*Q+_*j,r[14]=m*C+v*L+p*U+_*me,r[3]=M*b+E*w+y*N+R*J,r[7]=M*g+E*P+y*k+R*X,r[11]=M*S+E*B+y*Q+R*j,r[15]=M*C+E*L+y*U+R*me,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],c=e[5],o=e[9],l=e[13],u=e[2],h=e[6],d=e[10],f=e[14],m=e[3],v=e[7],p=e[11],_=e[15],M=o*f-l*d,E=c*f-l*h,y=c*d-o*h,R=a*f-l*u,b=a*d-o*u,g=a*h-c*u;return t*(v*M-p*E+_*y)-i*(m*M-p*R+_*b)+s*(m*E-v*R+_*g)-r*(m*y-v*b+p*g)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],c=e[9],o=e[2],l=e[6],u=e[10];return t*(a*u-c*l)-i*(r*u-c*o)+s*(r*l-a*o)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],o=e[6],l=e[7],u=e[8],h=e[9],d=e[10],f=e[11],m=e[12],v=e[13],p=e[14],_=e[15],M=t*c-i*a,E=t*o-s*a,y=t*l-r*a,R=i*o-s*c,b=i*l-r*c,g=s*l-r*o,S=u*v-h*m,C=u*p-d*m,w=u*_-f*m,P=h*p-d*v,B=h*_-f*v,L=d*_-f*p,N=M*L-E*B+y*P+R*w-b*C+g*S;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const k=1/N;return e[0]=(c*L-o*B+l*P)*k,e[1]=(s*B-i*L-r*P)*k,e[2]=(v*g-p*b+_*R)*k,e[3]=(d*b-h*g-f*R)*k,e[4]=(o*w-a*L-l*C)*k,e[5]=(t*L-s*w+r*C)*k,e[6]=(p*y-m*g-_*E)*k,e[7]=(u*g-d*y+f*E)*k,e[8]=(a*B-c*w+l*S)*k,e[9]=(i*w-t*B-r*S)*k,e[10]=(m*b-v*y+_*M)*k,e[11]=(h*y-u*b-f*M)*k,e[12]=(c*C-a*P-o*S)*k,e[13]=(t*P-i*C+s*S)*k,e[14]=(v*E-m*R-p*M)*k,e[15]=(u*R-h*E+d*M)*k,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,c=e.y,o=e.z,l=r*a,u=r*c;return this.set(l*a+i,l*c-s*o,l*o+s*c,0,l*c+s*o,u*c+i,u*o-s*a,0,l*o-s*c,u*o+s*a,r*o*o+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,a=t._y,c=t._z,o=t._w,l=r+r,u=a+a,h=c+c,d=r*l,f=r*u,m=r*h,v=a*u,p=a*h,_=c*h,M=o*l,E=o*u,y=o*h,R=i.x,b=i.y,g=i.z;return s[0]=(1-(v+_))*R,s[1]=(f+y)*R,s[2]=(m-E)*R,s[3]=0,s[4]=(f-y)*b,s[5]=(1-(d+_))*b,s[6]=(p+M)*b,s[7]=0,s[8]=(m+E)*g,s[9]=(p-M)*g,s[10]=(1-(d+v))*g,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];const r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Ji.set(s[0],s[1],s[2]).length();const c=Ji.set(s[4],s[5],s[6]).length(),o=Ji.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Rn.copy(this);const l=1/a,u=1/c,h=1/o;return Rn.elements[0]*=l,Rn.elements[1]*=l,Rn.elements[2]*=l,Rn.elements[4]*=u,Rn.elements[5]*=u,Rn.elements[6]*=u,Rn.elements[8]*=h,Rn.elements[9]*=h,Rn.elements[10]*=h,t.setFromRotationMatrix(Rn),i.x=a,i.y=c,i.z=o,this}makePerspective(e,t,i,s,r,a,c=Ln,o=!1){const l=this.elements,u=2*r/(t-e),h=2*r/(i-s),d=(t+e)/(t-e),f=(i+s)/(i-s);let m,v;if(o)m=r/(a-r),v=a*r/(a-r);else if(c===Ln)m=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(c===lr)m=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+c);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,c=Ln,o=!1){const l=this.elements,u=2/(t-e),h=2/(i-s),d=-(t+e)/(t-e),f=-(i+s)/(i-s);let m,v;if(o)m=1/(a-r),v=a/(a-r);else if(c===Ln)m=-2/(a-r),v=-(a+r)/(a-r);else if(c===lr)m=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+c);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=m,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};_a.prototype.isMatrix4=!0;let ut=_a;const Ji=new z,Rn=new ut,mp=new z(0,0,0),gp=new z(1,1,1),hi=new z,Mr=new z,an=new z,Bc=new ut,Ic=new Ki;class li{constructor(e=0,t=0,i=0,s=li.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],a=s[4],c=s[8],o=s[1],l=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Qe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(c,f),this._z=Math.atan2(o,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-Qe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(c,f));break;case"XZY":this._z=Math.asin(-Qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(c,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Ne("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Bc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Bc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ic.setFromEuler(this),this.setFromQuaternion(Ic,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}li.DEFAULT_ORDER="XYZ";class Mh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let _p=0;const Nc=new z,ji=new Ki,Xn=new ut,Sr=new z,Us=new z,vp=new z,Mp=new Ki,Uc=new z(1,0,0),Oc=new z(0,1,0),Gc=new z(0,0,1),kc={type:"added"},Sp={type:"removed"},es={type:"childadded",child:null},Xa={type:"childremoved",child:null};let qa=!0,Ya=!0;class hn extends Zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_p++}),this.uuid=hr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=hn.DEFAULT_UP.clone();const e=new z,t=new li,i=new Ki,s=new z(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ut},normalMatrix:{value:new Ie}}),this.matrix=new ut,this.matrixWorld=new ut,this.matrixAutoUpdate=qa,this.matrixWorldAutoUpdate=Ya,this.matrixWorldNeedsUpdate=!1,this.layers=new Mh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ji.setFromAxisAngle(e,t),this.quaternion.multiply(ji),this}rotateOnWorldAxis(e,t){return ji.setFromAxisAngle(e,t),this.quaternion.premultiply(ji),this}rotateX(e){return this.rotateOnAxis(Uc,e)}rotateY(e){return this.rotateOnAxis(Oc,e)}rotateZ(e){return this.rotateOnAxis(Gc,e)}translateOnAxis(e,t){return Nc.copy(e).applyQuaternion(this.quaternion),this.position.add(Nc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Uc,e)}translateY(e){return this.translateOnAxis(Oc,e)}translateZ(e){return this.translateOnAxis(Gc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Sr.copy(e):Sr.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Us.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(Us,Sr,this.up):Xn.lookAt(Sr,Us,this.up),this.quaternion.setFromRotationMatrix(Xn),s&&(Xn.extractRotation(s.matrixWorld),ji.setFromRotationMatrix(Xn),this.quaternion.premultiply(ji.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(rt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(kc),es.child=e,this.dispatchEvent(es),es.child=null):rt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Sp),Xa.child=e,this.dispatchEvent(Xa),Xa.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Xn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Xn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(kc),es.child=e,this.dispatchEvent(es),es.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Us,e,vp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Us,Mp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const r=this.children;for(let a=0,c=r.length;a<c;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(c=>({...c,boundingBox:c.boundingBox?c.boundingBox.toJSON():void 0,boundingSphere:c.boundingSphere?c.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(c=>({...c})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(c,o){return c[o.uuid]===void 0&&(c[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const c=this.geometry.parameters;if(c!==void 0&&c.shapes!==void 0){const o=c.shapes;if(Array.isArray(o))for(let l=0,u=o.length;l<u;l++){const h=o[l];r(e.shapes,h)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const c=[];for(let o=0,l=this.material.length;o<l;o++)c.push(r(e.materials,this.material[o]));s.material=c}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let c=0;c<this.children.length;c++)s.children.push(this.children[c].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let c=0;c<this.animations.length;c++){const o=this.animations[c];s.animations.push(r(e.animations,o))}}if(t){const c=a(e.geometries),o=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),f=a(e.animations),m=a(e.nodes);c.length>0&&(i.geometries=c),o.length>0&&(i.materials=o),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(c){const o=[];for(const l in c){const u=c[l];delete u.metadata,o.push(u)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ti('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),qa}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ti('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),qa=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ti('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ya}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ti('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ya=e}}hn.DEFAULT_UP=new z(0,1,0);class zi extends hn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Ap={type:"move"};class Za{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null;const c=this._targetRay,o=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,i),_=this._getHandJoint(l,v);p!==null&&(_.matrix.fromArray(p.transform.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=p.radius),_.visible=p!==null}const u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,m=.005;l.inputState.pinching&&d>f+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:e,target:this})));c!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1,this.dispatchEvent(Ap)))}return c!==null&&(c.visible=s!==null),o!==null&&(o.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new zi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Sh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Tn={h:0,s:0,l:0},Bi={h:0,s:0,l:0};function Ka(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Oe{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Je.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Je.workingColorSpace){return this.r=e,this.g=t,this.b=i,Je.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Je.workingColorSpace){if(e=ap(e,1),t=Qe(t,0,1),i=Qe(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Ka(a,r,e+1/3),this.g=Ka(a,r,e),this.b=Ka(a,r,e-1/3)}return Je.colorSpaceToWorking(this,s),this}setStyle(e,t=ln){function i(r){r!==void 0&&parseFloat(r)<1&&Ne("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],c=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ne("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ne("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ln){const i=Sh[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ne("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ri(e.r),this.g=ri(e.g),this.b=ri(e.b),this}copyLinearToSRGB(e){return this.r=vs(e.r),this.g=vs(e.g),this.b=vs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ln){return Je.workingToColorSpace(Zt.copy(this),e),Math.round(Qe(Zt.r*255,0,255))*65536+Math.round(Qe(Zt.g*255,0,255))*256+Math.round(Qe(Zt.b*255,0,255))}getHexString(e=ln){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Je.workingColorSpace){Je.workingToColorSpace(Zt.copy(this),t);const i=Zt.r,s=Zt.g,r=Zt.b,a=Math.max(i,s,r),c=Math.min(i,s,r);let o,l;const u=(c+a)/2;if(c===a)o=0,l=0;else{const h=a-c;switch(l=u<=.5?h/(a+c):h/(2-a-c),a){case i:o=(s-r)/h+(s<r?6:0);break;case s:o=(r-i)/h+2;break;case r:o=(i-s)/h+4;break}o/=6}return e.h=o,e.s=l,e.l=u,e}getRGB(e,t=Je.workingColorSpace){return Je.workingToColorSpace(Zt.copy(this),t),e.r=Zt.r,e.g=Zt.g,e.b=Zt.b,e}getStyle(e=ln){Je.workingToColorSpace(Zt.copy(this),e);const t=Zt.r,i=Zt.g,s=Zt.b;return e!==ln?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Tn),this.setHSL(Tn.h+e,Tn.s+t,Tn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Tn),e.getHSL(Bi),Tn.s===0&&(Tn.h=Bi.h),Bi.s===0&&(Bi.h=Tn.h);const i=ka(Tn.h,Bi.h,t),s=ka(Tn.s,Bi.s,t),r=ka(Tn.l,Bi.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Zt=new Oe;Oe.NAMES=Sh;class xp extends hn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new li,this.environmentIntensity=1,this.environmentRotation=new li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const wn=new z,qn=new z,Qa=new z,Yn=new z,ts=new z,ns=new z,zc=new z,$a=new z,Ja=new z,ja=new z,eo=new _t,to=new _t,no=new _t;class Ai{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),wn.subVectors(e,t),s.cross(wn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){wn.subVectors(s,t),qn.subVectors(i,t),Qa.subVectors(e,t);const a=wn.dot(wn),c=wn.dot(qn),o=wn.dot(Qa),l=qn.dot(qn),u=qn.dot(Qa),h=a*l-c*c;if(h===0)return r.set(0,0,0),null;const d=1/h,f=(l*o-c*u)*d,m=(a*u-c*o)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Yn)===null?!1:Yn.x>=0&&Yn.y>=0&&Yn.x+Yn.y<=1}static getInterpolation(e,t,i,s,r,a,c,o){return this.getBarycoord(e,t,i,s,Yn)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,Yn.x),o.addScaledVector(a,Yn.y),o.addScaledVector(c,Yn.z),o)}static getInterpolatedAttribute(e,t,i,s,r,a){return eo.setScalar(0),to.setScalar(0),no.setScalar(0),eo.fromBufferAttribute(e,t),to.fromBufferAttribute(e,i),no.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(eo,r.x),a.addScaledVector(to,r.y),a.addScaledVector(no,r.z),a}static isFrontFacing(e,t,i,s){return wn.subVectors(i,t),qn.subVectors(e,t),wn.cross(qn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wn.subVectors(this.c,this.b),qn.subVectors(this.a,this.b),wn.cross(qn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Ai.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Ai.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return Ai.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return Ai.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Ai.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let a,c;ts.subVectors(s,i),ns.subVectors(r,i),$a.subVectors(e,i);const o=ts.dot($a),l=ns.dot($a);if(o<=0&&l<=0)return t.copy(i);Ja.subVectors(e,s);const u=ts.dot(Ja),h=ns.dot(Ja);if(u>=0&&h<=u)return t.copy(s);const d=o*h-u*l;if(d<=0&&o>=0&&u<=0&&o-u>0)return a=o/(o-u),t.copy(i).addScaledVector(ts,a);ja.subVectors(e,r);const f=ts.dot(ja),m=ns.dot(ja);if(m>=0&&f<=m)return t.copy(r);const v=f*l-o*m;if(v<=0&&l>=0&&m<=0)return c=l/(l-m),t.copy(i).addScaledVector(ns,c);const p=u*m-f*h;if(p<=0&&h-u>=0&&f-m>=0)return zc.subVectors(r,s),c=(h-u)/(h-u+(f-m)),t.copy(s).addScaledVector(zc,c);const _=1/(p+v+d);return a=v*_,c=d*_,t.copy(i).addScaledVector(ts,a).addScaledVector(ns,c)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Qi{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Cn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Cn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=Cn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,c=r.count;a<c;a++)e.isMesh===!0?e.getVertexPosition(a,Cn):Cn.fromBufferAttribute(r,a),Cn.applyMatrix4(e.matrixWorld),this.expandByPoint(Cn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ar.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ar.copy(i.boundingBox)),Ar.applyMatrix4(e.matrixWorld),this.union(Ar)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Cn),Cn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Os),xr.subVectors(this.max,Os),is.subVectors(e.a,Os),ss.subVectors(e.b,Os),rs.subVectors(e.c,Os),!io(yp,is,ss,rs,xr)))return!1;di.subVectors(ss,is),fi.subVectors(rs,ss),Ii.subVectors(is,rs);let t=[0,-di.z,di.y,0,-fi.z,fi.y,0,-Ii.z,Ii.y,di.z,0,-di.x,fi.z,0,-fi.x,Ii.z,0,-Ii.x,-di.y,di.x,0,-fi.y,fi.x,0,-Ii.y,Ii.x,0];return io(t,is,ss,rs,xr)?(yr.crossVectors(di,fi),t=[yr.x,yr.y,yr.z],io(t,is,ss,rs,xr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Cn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Cn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Zn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Zn=[new z,new z,new z,new z,new z,new z,new z,new z],Cn=new z,Ar=new Qi,is=new z,ss=new z,rs=new z,di=new z,fi=new z,Ii=new z,Os=new z,xr=new z,yr=new z,Ni=new z,yp=[1,0,0,0,1,0,0,0,1];function io(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Ni.fromArray(n,r);const c=s.x*Math.abs(Ni.x)+s.y*Math.abs(Ni.y)+s.z*Math.abs(Ni.z),o=e.dot(Ni),l=t.dot(Ni),u=i.dot(Ni);if(Math.max(-Math.max(o,l,u),Math.min(o,l,u))>c)return!1}return!0}const Dt=new z,Er=new We;let Ep=0;class Ri extends Zi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ep++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=tp,this.updateRanges=[],this.gpuType=Mn,this.version=0,this._normalizationScale=e!==void 0?Fl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Er.fromBufferAttribute(this,t),Er.applyMatrix3(e),this.setXY(t,Er.x,Er.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Dt.fromBufferAttribute(this,t),Dt.applyMatrix3(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Dt.fromBufferAttribute(this,t),Dt.applyMatrix4(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Dt.fromBufferAttribute(this,t),Dt.applyNormalMatrix(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Dt.fromBufferAttribute(this,t),Dt.transformDirection(e),this.setXYZ(t,Dt.x,Dt.y,Dt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):op(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):lp(e,this.array)}}class Ah extends Ri{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class xh extends Ri{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class Et extends Ri{constructor(e,t,i){super(new Float32Array(e),t,i)}}const bp=new Qi,Gs=new z,so=new z;class dr{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):bp.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Gs.subVectors(e,this.center);const t=Gs.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Gs,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(so.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Gs.copy(e.center).add(so)),this.expandByPoint(Gs.copy(e.center).sub(so))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Rp=0;const _n=new ut,ro=new hn,as=new z,on=new Qi,ks=new Qi,In=new z,br=new z,Rr=new z;class xn extends Zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=hr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(np(e)?xh:Ah)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Ie().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return _n.makeRotationFromQuaternion(e),this.applyMatrix4(_n),this}rotateX(e){return _n.makeRotationX(e),this.applyMatrix4(_n),this}rotateY(e){return _n.makeRotationY(e),this.applyMatrix4(_n),this}rotateZ(e){return _n.makeRotationZ(e),this.applyMatrix4(_n),this}translate(e,t,i){return _n.makeTranslation(e,t,i),this.applyMatrix4(_n),this}scale(e,t,i){return _n.makeScale(e,t,i),this.applyMatrix4(_n),this}lookAt(e){return ro.lookAt(e),ro.updateMatrix(),this.applyMatrix4(ro.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(as).negate(),this.translate(as.x,as.y,as.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Et(i,3))}else{const i=Math.min(e.length,t.count);for(let s=0;s<i;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ne("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];on.setFromBufferAttribute(r),this.morphTargetsRelative?(br.addVectors(this.boundingBox.min,on.min),Rr.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(br),this.boundingBox.expandByPoint(Rr)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&rt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new dr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){rt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){const i=this.boundingSphere.center;if(on.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const c=t[r];ks.setFromBufferAttribute(c),this.morphTargetsRelative?(br.addVectors(on.min,ks.min),Rr.addVectors(on.max,ks.max),on.expandByPoint(br),on.expandByPoint(Rr)):(on.expandByPoint(ks.min),on.expandByPoint(ks.max))}on.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)In.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(In));if(t)for(let r=0,a=t.length;r<a;r++){const c=t[r],o=this.morphTargetsRelative;for(let l=0,u=c.count;l<u;l++)In.fromBufferAttribute(c,l),o&&(as.fromBufferAttribute(e,l),In.add(as)),s=Math.max(s,i.distanceToSquared(In))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&rt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){rt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,s=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Ri(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));const c=[],o=[],l=new Uint8Array(i.count);for(let C=0;C<i.count;C++)c[C]=new z,o[C]=new z;const u=new z,h=new z,d=new z,f=new We,m=new We,v=new We,p=new z,_=new z;function M(C,w,P){l[C]=l[w]=l[P]=1,u.fromBufferAttribute(i,C),h.fromBufferAttribute(i,w),d.fromBufferAttribute(i,P),f.fromBufferAttribute(r,C),m.fromBufferAttribute(r,w),v.fromBufferAttribute(r,P),h.sub(u),d.sub(u),m.sub(f),v.sub(f);const B=1/(m.x*v.y-v.x*m.y);isFinite(B)&&(p.copy(h).multiplyScalar(v.y).addScaledVector(d,-m.y).multiplyScalar(B),_.copy(d).multiplyScalar(m.x).addScaledVector(h,-v.x).multiplyScalar(B),c[C].add(p),c[w].add(p),c[P].add(p),o[C].add(_),o[w].add(_),o[P].add(_))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let C=0,w=E.length;C<w;++C){const P=E[C],B=P.start,L=P.count;for(let N=B,k=Math.min(e.count,B+L);N<k;N+=3)M(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const y=new z,R=new z,b=new z,g=new z;function S(C){b.fromBufferAttribute(s,C),g.copy(b);const w=c[C];y.copy(w),y.sub(b.multiplyScalar(b.dot(w))).normalize(),y.lengthSq()===0&&(Math.abs(g.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(g,y).normalize()),R.crossVectors(g,w);const B=R.dot(o[C])<0?-1:1;a.setXYZW(C,y.x,y.y,y.z,B)}for(let C=0,w=i.count;C<w;++C)l[C]&&S(C);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Ri(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const s=new z,r=new z,a=new z,c=new z,o=new z,l=new z,u=new z,h=new z;if(e)for(let d=0,f=e.count;d<f;d+=3){const m=e.getX(d+0),v=e.getX(d+1),p=e.getX(d+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,p),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),c.fromBufferAttribute(i,m),o.fromBufferAttribute(i,v),l.fromBufferAttribute(i,p),c.add(u),o.add(u),l.add(u),i.setXYZ(m,c.x,c.y,c.z),i.setXYZ(v,o.x,o.y,o.z),i.setXYZ(p,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)In.fromBufferAttribute(e,t),In.normalize(),e.setXYZ(t,In.x,In.y,In.z)}toNonIndexed(){function e(c,o){const l=c.array,u=c.itemSize,h=c.normalized,d=new l.constructor(o.length*u);let f=0,m=0;for(let v=0,p=o.length;v<p;v++){c.isInterleavedBufferAttribute?f=o[v]*c.data.stride+c.offset:f=o[v]*u;for(let _=0;_<u;_++)d[m++]=l[f++]}return new Ri(d,u,h)}if(this.index===null)return Ne("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new xn,i=this.index.array,s=this.attributes;for(const c in s){const o=s[c],l=e(o,i);t.setAttribute(c,l)}const r=this.morphAttributes;for(const c in r){const o=[],l=r[c];for(let u=0,h=l.length;u<h;u++){const d=l[u],f=e(d,i);o.push(f)}t.morphAttributes[c]=o}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let c=0,o=a.length;c<o;c++){const l=a[c];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const o=this.parameters;for(const l in o)o[l]!==void 0&&(e[l]=o[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const o in i){const l=i[o];e.data.attributes[o]=l.toJSON(e.data)}const s={};let r=!1;for(const o in this.morphAttributes){const l=this.morphAttributes[o],u=[];for(let h=0,d=l.length;h<d;h++){const f=l[h];u.push(f.toJSON(e.data))}u.length>0&&(s[o]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const c=this.boundingSphere;return c!==null&&(e.data.boundingSphere=c.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const s=e.attributes;for(const l in s){const u=s[l];this.setAttribute(l,u.clone(t))}const r=e.morphAttributes;for(const l in r){const u=[],h=r[l];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,u=a.length;l<u;l++){const h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}const c=e.boundingBox;c!==null&&(this.boundingBox=c.clone());const o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ao=new z,Tp=new z,wp=new Ie;class mi{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=ao.subVectors(i,t).cross(Tp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const s=e.delta(ao),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||wp.getNormalMatrix(e),s=this.coplanarPoint(ao).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Cp=0;class fr extends Zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=hr(),this.name="",this.type="Material",this.blending=tr,this.side=Wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$u,this.blendDst=Ju,this.blendEquation=hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Oe(0,0,0),this.blendAlpha=0,this.depthFunc=ar,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Kf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Oa,this.stencilZFail=Oa,this.stencilZPass=Oa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Ne(`Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){Ne(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const a=[];for(const c in r){const o=r[c];delete o.metadata,a.push(o)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Oe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new mi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new We().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new We().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const Kn=new z,oo=new z,Tr=new z,wr=new z;class Fp{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Kn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Kn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Kn.copy(this.origin).addScaledVector(this.direction,t),Kn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){oo.copy(e).add(t).multiplyScalar(.5),Tr.copy(t).sub(e).normalize(),wr.copy(this.origin).sub(oo);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Tr),c=wr.dot(this.direction),o=-wr.dot(Tr),l=wr.lengthSq(),u=Math.abs(1-a*a);let h,d,f,m;if(u>0)if(h=a*o-c,d=a*c-o,m=r*u,h>=0)if(d>=-m)if(d<=m){const v=1/u;h*=v,d*=v,f=h*(h+a*d+2*c)+d*(a*h+d+2*o)+l}else d=r,h=Math.max(0,-(a*d+c)),f=-h*h+d*(d+2*o)+l;else d=-r,h=Math.max(0,-(a*d+c)),f=-h*h+d*(d+2*o)+l;else d<=-m?(h=Math.max(0,-(-a*r+c)),d=h>0?-r:Math.min(Math.max(-r,-o),r),f=-h*h+d*(d+2*o)+l):d<=m?(h=0,d=Math.min(Math.max(-r,-o),r),f=d*(d+2*o)+l):(h=Math.max(0,-(a*r+c)),d=h>0?r:Math.min(Math.max(-r,-o),r),f=-h*h+d*(d+2*o)+l);else d=a>0?-r:r,h=Math.max(0,-(a*d+c)),f=-h*h+d*(d+2*o)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(oo).addScaledVector(Tr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Kn.subVectors(e.center,this.origin);const i=Kn.dot(this.direction),s=Kn.dot(Kn)-i*i,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),c=i-a,o=i+a;return o<0?null:c<0?this.at(o,t):this.at(c,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,c,o;const l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(i=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(i=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(c=(e.min.z-d.z)*h,o=(e.max.z-d.z)*h):(c=(e.max.z-d.z)*h,o=(e.min.z-d.z)*h),i>o||c>s)||((c>i||i!==i)&&(i=c),(o<s||s!==s)&&(s=o),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Kn)!==null}intersectTriangle(e,t,i,s,r){const a=this.origin,c=this.direction,o=c.x,l=c.y,u=c.z,h=e.x-a.x,d=e.y-a.y,f=e.z-a.z,m=t.x-a.x,v=t.y-a.y,p=t.z-a.z,_=i.x-a.x,M=i.y-a.y,E=i.z-a.z,y=Math.abs(o),R=Math.abs(l),b=Math.abs(u);let g,S,C,w,P,B,L,N,k,Q,U,J;if(y>=R&&y>=b?(C=o,B=h,k=m,J=_,o>=0?(g=l,S=u,w=d,P=f,L=v,N=p,Q=M,U=E):(g=u,S=l,w=f,P=d,L=p,N=v,Q=E,U=M)):R>=b?(C=l,B=d,k=v,J=M,l>=0?(g=u,S=o,w=f,P=h,L=p,N=m,Q=E,U=_):(g=o,S=u,w=h,P=f,L=m,N=p,Q=_,U=E)):(C=u,B=f,k=p,J=E,u>=0?(g=o,S=l,w=h,P=d,L=m,N=v,Q=_,U=M):(g=l,S=o,w=d,P=h,L=v,N=m,Q=M,U=_)),C===0)return null;const X=g/C,j=S/C,me=1/C,Se=w-X*B,Xe=P-j*B,K=L-X*k,ge=N-j*k,xe=Q-X*J,Ce=U-j*J,_e=xe*ge-Ce*K,Ue=Se*Ce-Xe*xe,Pt=K*Xe-ge*Se;if(s){if(_e<0||Ue<0||Pt<0)return null}else if((_e<0||Ue<0||Pt<0)&&(_e>0||Ue>0||Pt>0))return null;const Fe=_e+Ue+Pt;if(Fe===0)return null;const ot=me*(_e*B+Ue*k+Pt*J);return(Fe>0?ot<0:ot>0)?null:this.at(ot/Fe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class fs extends fr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Oe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=ju,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Hc=new ut,Ui=new Fp,Cr=new dr,Vc=new z,Fr=new z,Pr=new z,Lr=new z,Wc=new z,Xc=new z,qc=new z,Dr=new We,Br=new We,Ir=new We,lo=new _t,Nr=new _t,Yc=new z,Ur=new z;class jt extends hn{constructor(e=new xn,t=new fs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const c=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){const s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],c=s.morphTargetsRelative;i.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(a&&o){Nr.setScalar(0);for(let l=0,u=a.length;l<u;l++){const h=o[l];h!==0&&(lo.fromBufferAttribute(a[l],t),c?Nr.addScaledVector(lo,h):Nr.addScaledVector(lo.sub(i),h))}i.add(Nr)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Cr.copy(i.boundingSphere),Cr.applyMatrix4(r),Ui.copy(e.ray).recast(e.near),!(Cr.containsPoint(Ui.origin)===!1&&(Ui.intersectSphere(Cr,Vc)===null||Ui.origin.distanceToSquared(Vc)>(e.far-e.near)**2))&&(Hc.copy(r).invert(),Ui.copy(e.ray).applyMatrix4(Hc),!(i.boundingBox!==null&&Ui.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ui)))}_computeIntersections(e,t,i){let s;const r=this.geometry,a=this.material,c=r.index,o=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(c!==null)if(Array.isArray(a))for(let m=0,v=d.length;m<v;m++){const p=d[m],_=a[p.materialIndex],M=Math.max(p.start,f.start),E=Math.min(c.count,Math.min(p.start+p.count,f.start+f.count));for(let y=M,R=E;y<R;y+=3){const b=c.getX(y),g=c.getX(y+1),S=c.getX(y+2);s=Or(this,_,e,i,l,u,h,b,g,S),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const m=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let p=m,_=v;p<_;p+=3){const M=c.getX(p),E=c.getX(p+1),y=c.getX(p+2);s=Or(this,a,e,i,l,u,h,M,E,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(o!==void 0)if(Array.isArray(a))for(let m=0,v=d.length;m<v;m++){const p=d[m],_=a[p.materialIndex],M=Math.max(p.start,f.start),E=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let y=M,R=E;y<R;y+=3){const b=y,g=y+1,S=y+2;s=Or(this,_,e,i,l,u,h,b,g,S),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const m=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let p=m,_=v;p<_;p+=3){const M=p,E=p+1,y=p+2;s=Or(this,a,e,i,l,u,h,M,E,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function Pp(n,e,t,i,s,r,a,c){let o;if(e.side===nn?o=i.intersectTriangle(a,r,s,!0,c):o=i.intersectTriangle(s,r,a,e.side===Wi,c),o===null)return null;Ur.copy(c),Ur.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(Ur);return l<t.near||l>t.far?null:{distance:l,point:Ur.clone(),object:n}}function Or(n,e,t,i,s,r,a,c,o,l){n.getVertexAttribute("position",c,Fr),n.getVertexAttribute("position",o,Pr),n.getVertexAttribute("position",l,Lr);const u=Pp(n,e,t,i,Fr,Pr,Lr,Yc);if(u){const h=new z;Ai.getBarycoord(Yc,Fr,Pr,Lr,h),s&&(n.getVertexAttribute("uv",c,Dr),n.getVertexAttribute("uv",o,Br),n.getVertexAttribute("uv",l,Ir),u.uv=new We().addScaledVector(Dr,h.x).addScaledVector(Br,h.y).addScaledVector(Ir,h.z)),r&&(n.getVertexAttribute("uv1",c,Dr),n.getVertexAttribute("uv1",o,Br),n.getVertexAttribute("uv1",l,Ir),u.uv1=new We().addScaledVector(Dr,h.x).addScaledVector(Br,h.y).addScaledVector(Ir,h.z)),a&&(n.getVertexAttribute("normal",c,Wc),n.getVertexAttribute("normal",o,Xc),n.getVertexAttribute("normal",l,qc),u.normal=new z().addScaledVector(Wc,h.x).addScaledVector(Xc,h.y).addScaledVector(qc,h.z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const d={a:c,b:o,c:l,normal:new z,materialIndex:0};Ai.getNormal(Fr,Pr,Lr,d.normal),u.face=d,u.barycoord=h}return u}class yh extends Kt{constructor(e=null,t=1,i=1,s,r,a,c,o,l=Tt,u=Tt,h,d){super(null,a,c,o,l,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Zc extends Ri{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const os=new ut,Kc=new ut,Gr=[],Qc=new Qi,Lp=new ut,zs=new jt,Hs=new dr;class Eh extends jt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Zc(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Lp)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Qi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,os),Qc.copy(e.boundingBox).applyMatrix4(os),this.boundingBox.union(Qc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new dr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,os),Hs.copy(e.boundingSphere).applyMatrix4(os),this.boundingSphere.union(Hs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let c=0;c<i.length;c++)i[c]=s[a+c]}raycast(e,t){const i=this.matrixWorld,s=this.count;if(zs.geometry=this.geometry,zs.material=this.material,zs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Hs.copy(this.boundingSphere),Hs.applyMatrix4(i),e.ray.intersectsSphere(Hs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,os),Kc.multiplyMatrices(i,os),zs.matrixWorld=Kc,zs.raycast(e,Gr);for(let a=0,c=Gr.length;a<c;a++){const o=Gr[a];o.instanceId=r,o.object=this,t.push(o)}Gr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Zc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new yh(new Float32Array(s*this.count),s,this.count,Rl,Mn));const r=this.morphTexture.source.data.data;let a=0;for(let l=0;l<i.length;l++)a+=i[l];const c=this.geometry.morphTargetsRelative?1:1-a,o=s*e;return r[o]=c,r.set(i,o+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Oi=new dr,Dp=new We(.5,.5),kr=new z;class cr{constructor(e=new mi,t=new mi,i=new mi,s=new mi,r=new mi,a=new mi){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){const c=this.planes;return c[0].copy(e),c[1].copy(t),c[2].copy(i),c[3].copy(s),c[4].copy(r),c[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Ln,i=!1){const s=this.planes,r=e.elements,a=r[0],c=r[1],o=r[2],l=r[3],u=r[4],h=r[5],d=r[6],f=r[7],m=r[8],v=r[9],p=r[10],_=r[11],M=r[12],E=r[13],y=r[14],R=r[15];if(s[0].setComponents(l-a,f-u,_-m,R-M).normalize(),s[1].setComponents(l+a,f+u,_+m,R+M).normalize(),s[2].setComponents(l+c,f+h,_+v,R+E).normalize(),s[3].setComponents(l-c,f-h,_-v,R-E).normalize(),i)s[4].setComponents(o,d,p,y).normalize(),s[5].setComponents(l-o,f-d,_-p,R-y).normalize();else if(s[4].setComponents(l-o,f-d,_-p,R-y).normalize(),t===Ln)s[5].setComponents(l+o,f+d,_+p,R+y).normalize();else if(t===lr)s[5].setComponents(o,d,p,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Oi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Oi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Oi)}intersectsSprite(e){Oi.center.set(0,0,0);const t=Dp.distanceTo(e.center);return Oi.radius=.7071067811865476+t,Oi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Oi)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(kr.x=s.normal.x>0?e.max.x:e.min.x,kr.y=s.normal.y>0?e.max.y:e.min.y,kr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(kr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const $c=new ut;class Ll{constructor(){this.coordinateSystem=Ln,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){const r=t[s];$c.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new cr),i[s].setFromProjectionMatrix($c,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new cr),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new Ll().copy(this)}}class bh extends Kt{constructor(e=[],t=wi,i,s,r,a,c,o,l,u){super(e,t,i,s,r,a,c,o,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Bp extends Kt{constructor(e,t,i,s,r,a,c,o,l){super(e,t,i,s,r,a,c,o,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ys extends Kt{constructor(e,t,i=Vn,s,r,a,c=Tt,o=Tt,l,u=oi,h=1){if(u!==oi&&u!==$n)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:h};super(d,s,r,a,c,o,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Pl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Rh extends ys{constructor(e,t=Vn,i=wi,s,r,a=Tt,c=Tt,o,l=oi){const u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,i,s,r,a,c,o,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Th extends Kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class pr extends xn{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};const c=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const o=[],l=[],u=[],h=[];let d=0,f=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(o),this.setAttribute("position",new Et(l,3)),this.setAttribute("normal",new Et(u,3)),this.setAttribute("uv",new Et(h,2));function m(v,p,_,M,E,y,R,b,g,S,C){const w=y/g,P=R/S,B=y/2,L=R/2,N=b/2,k=g+1,Q=S+1;let U=0,J=0;const X=new z;for(let j=0;j<Q;j++){const me=j*P-L;for(let Se=0;Se<k;Se++){const Xe=Se*w-B;X[v]=Xe*M,X[p]=me*E,X[_]=N,l.push(X.x,X.y,X.z),X[v]=0,X[p]=0,X[_]=b>0?1:-1,u.push(X.x,X.y,X.z),h.push(Se/g),h.push(1-j/S),U+=1}}for(let j=0;j<S;j++)for(let me=0;me<g;me++){const Se=d+me+k*j,Xe=d+me+k*(j+1),K=d+(me+1)+k*(j+1),ge=d+(me+1)+k*j;o.push(Se,Xe,ge),o.push(Xe,K,ge),J+=6}c.addGroup(f,J,C),f+=J,d+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new pr(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Dl extends xn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],a=[],c=[],o=[],l=new z,u=new We;a.push(0,0,0),c.push(0,0,1),o.push(.5,.5);for(let h=0,d=3;h<=t;h++,d+=3){const f=i+h/t*s;l.x=e*Math.cos(f),l.y=e*Math.sin(f),a.push(l.x,l.y,l.z),c.push(0,0,1),u.x=(a[d]/e+1)/2,u.y=(a[d+1]/e+1)/2,o.push(u.x,u.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Et(a,3)),this.setAttribute("normal",new Et(c,3)),this.setAttribute("uv",new Et(o,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Dl(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Bl extends xn{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,c=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:c,thetaLength:o};const l=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],d=[],f=[];let m=0;const v=[],p=i/2;let _=0;M(),a===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(u),this.setAttribute("position",new Et(h,3)),this.setAttribute("normal",new Et(d,3)),this.setAttribute("uv",new Et(f,2));function M(){const y=new z,R=new z;let b=0;const g=(t-e)/i;for(let S=0;S<=r;S++){const C=[],w=S/r,P=w*(t-e)+e;for(let B=0;B<=s;B++){const L=B/s,N=L*o+c,k=Math.sin(N),Q=Math.cos(N);R.x=P*k,R.y=-w*i+p,R.z=P*Q,h.push(R.x,R.y,R.z),y.set(k,g,Q).normalize(),d.push(y.x,y.y,y.z),f.push(L,1-w),C.push(m++)}v.push(C)}for(let S=0;S<s;S++)for(let C=0;C<r;C++){const w=v[C][S],P=v[C+1][S],B=v[C+1][S+1],L=v[C][S+1];(e>0||C!==0)&&(u.push(w,P,L),b+=3),(t>0||C!==r-1)&&(u.push(P,B,L),b+=3)}l.addGroup(_,b,0),_+=b}function E(y){const R=m,b=new We,g=new z;let S=0;const C=y===!0?e:t,w=y===!0?1:-1;for(let B=1;B<=s;B++)h.push(0,p*w,0),d.push(0,w,0),f.push(.5,.5),m++;const P=m;for(let B=0;B<=s;B++){const N=B/s*o+c,k=Math.cos(N),Q=Math.sin(N);g.x=C*Q,g.y=p*w,g.z=C*k,h.push(g.x,g.y,g.z),d.push(0,w,0),b.x=k*.5+.5,b.y=Q*.5*w+.5,f.push(b.x,b.y),m++}for(let B=0;B<s;B++){const L=R+B,N=P+B;y===!0?u.push(N,N+1,L):u.push(N+1,N,L),S+=3}l.addGroup(_,S,y===!0?1:2),_+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Bl(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Ma extends xn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,a=t/2,c=Math.floor(i),o=Math.floor(s),l=c+1,u=o+1,h=e/c,d=t/o,f=[],m=[],v=[],p=[];for(let _=0;_<u;_++){const M=_*d-a;for(let E=0;E<l;E++){const y=E*h-r;m.push(y,-M,0),v.push(0,0,1),p.push(E/c),p.push(1-_/o)}}for(let _=0;_<o;_++)for(let M=0;M<c;M++){const E=M+l*_,y=M+l*(_+1),R=M+1+l*(_+1),b=M+1+l*_;f.push(E,y,b),f.push(y,R,b)}this.setIndex(f),this.setAttribute("position",new Et(m,3)),this.setAttribute("normal",new Et(v,3)),this.setAttribute("uv",new Et(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ma(e.width,e.height,e.widthSegments,e.heightSegments)}}class Il extends xn{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);const c=[],o=[],l=[],u=[];let h=e;const d=(t-e)/s,f=new z,m=new We;for(let v=0;v<=s;v++){for(let p=0;p<=i;p++){const _=r+p/i*a;f.x=h*Math.cos(_),f.y=h*Math.sin(_),o.push(f.x,f.y,f.z),l.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,u.push(m.x,m.y)}h+=d}for(let v=0;v<s;v++){const p=v*(i+1);for(let _=0;_<i;_++){const M=_+p,E=M,y=M+i+1,R=M+i+2,b=M+1;c.push(E,y,b),c.push(y,R,b)}}this.setIndex(c),this.setAttribute("position",new Et(o,3)),this.setAttribute("normal",new Et(l,3)),this.setAttribute("uv",new Et(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Il(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Sa extends xn{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,c=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:c},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const o=Math.min(a+c,Math.PI);let l=0;const u=[],h=new z,d=new z,f=[],m=[],v=[],p=[];for(let _=0;_<=i;_++){const M=[],E=_/i,y=a+E*c,R=e*Math.cos(y),b=Math.sqrt(e*e-R*R);let g=0;_===0&&a===0?g=.5/t:_===i&&o===Math.PI&&(g=-.5/t);for(let S=0;S<=t;S++){const C=S/t,w=s+C*r;h.x=-b*Math.cos(w),h.y=R,h.z=b*Math.sin(w),m.push(h.x,h.y,h.z),d.copy(h).normalize(),v.push(d.x,d.y,d.z),p.push(C+g,1-E),M.push(l++)}u.push(M)}for(let _=0;_<i;_++)for(let M=0;M<t;M++){const E=u[_][M+1],y=u[_][M],R=u[_+1][M],b=u[_+1][M+1];(_!==0||a>0)&&f.push(E,y,b),(_!==i-1||o<Math.PI)&&f.push(y,R,b)}this.setIndex(f),this.setAttribute("position",new Et(m,3)),this.setAttribute("normal",new Et(v,3)),this.setAttribute("uv",new Et(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Sa(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Es(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];if(Jc(s))s.isRenderTargetTexture?(Ne("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Jc(s[0])){const r=[];for(let a=0,c=s.length;a<c;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function $t(n){const e={};for(let t=0;t<n.length;t++){const i=Es(n[t]);for(const s in i)e[s]=i[s]}return e}function Jc(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Ip(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function wh(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Je.workingColorSpace}const Ch={clone:Es,merge:$t};var Np=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Up=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ci extends fr{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Np,this.fragmentShader=Up,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Es(e.uniforms),this.uniformsGroups=Ip(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Oe().setHex(s.value);break;case"v2":this.uniforms[i].value=new We().fromArray(s.value);break;case"v3":this.uniforms[i].value=new z().fromArray(s.value);break;case"v4":this.uniforms[i].value=new _t().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ie().fromArray(s.value);break;case"m4":this.uniforms[i].value=new ut().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Op extends Ci{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Fh extends fr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Oe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Oe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=rl,this.normalScale=new We(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Gp extends fr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Yf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class kp extends fr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Ph extends hn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Oe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class zp extends Ph{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(hn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Oe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const co=new ut,jc=new z,eu=new z;class Hp{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new We(512,512),this.mapType=un,this.map=null,this.mapPass=null,this.matrix=new ut,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new cr,this._frameExtents=new We(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;jc.setFromMatrixPosition(e.matrixWorld),t.position.copy(jc),eu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(eu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(co,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=s?s.z/r.x:1,c=s?s.w/r.y:1,o=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===lr||e.reversedDepth?t.set(.5*a,0,0,.5*a+o,0,.5*c,0,.5*c+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+o,0,.5*c,0,.5*c+l,0,0,.5,.5,0,0,0,1),t.multiply(co)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const zr=new z,Hr=new Ki,Nn=new z;class Lh extends hn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ut,this.projectionMatrix=new ut,this.projectionMatrixInverse=new ut,this.coordinateSystem=Ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(zr,Hr,Nn),Nn.x===1&&Nn.y===1&&Nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zr,Hr,Nn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){const s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(zr,Hr,Nn),Nn.x===1&&Nn.y===1&&Nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(zr,Hr,Nn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}}const pi=new z,tu=new We,nu=new We;class Pn extends Lh{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=al*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ga*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return al*2*Math.atan(Math.tan(Ga*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){pi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(pi.x,pi.y).multiplyScalar(-e/pi.z),pi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(pi.x,pi.y).multiplyScalar(-e/pi.z)}getViewSize(e,t){return this.getViewBounds(e,tu,nu),t.subVectors(nu,tu)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ga*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const o=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/o,t-=a.offsetY*i/l,s*=a.width/o,i*=a.height/l}const c=this.filmOffset;c!==0&&(r+=e*c/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Dh extends Lh{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,a=i+e,c=s+t,o=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,c-=u*this.view.offsetY,o=c-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,c,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Vp extends Hp{constructor(){super(new Dh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class iu extends Ph{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(hn.DEFAULT_UP),this.updateMatrix(),this.target=new hn,this.shadow=new Vp}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const ls=-90,cs=1;class Nl extends hn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Pn(ls,cs,e,t);s.layers=this.layers,this.add(s);const r=new Pn(ls,cs,e,t);r.layers=this.layers,this.add(r);const a=new Pn(ls,cs,e,t);a.layers=this.layers,this.add(a);const c=new Pn(ls,cs,e,t);c.layers=this.layers,this.add(c);const o=new Pn(ls,cs,e,t);o.layers=this.layers,this.add(o);const l=new Pn(ls,cs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,c,o]=t;for(const l of t)this.remove(l);if(e===Ln)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),c.up.set(0,1,0),c.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===lr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),c.up.set(0,-1,0),c.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,c,o,l,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(i,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}}class Wp extends Pn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}function su(n,e,t,i){const s=Xp(i);switch(t){case dh:return n*e;case Rl:return n*e/s.components*s.byteLength;case Tl:return n*e/s.components*s.byteLength;case qi:return n*e*2/s.components*s.byteLength;case wl:return n*e*2/s.components*s.byteLength;case fh:return n*e*3/s.components*s.byteLength;case zn:return n*e*4/s.components*s.byteLength;case Cl:return n*e*4/s.components*s.byteLength;case jr:case ea:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ta:case na:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Fo:case Lo:return Math.max(n,16)*Math.max(e,8)/4;case Co:case Po:return Math.max(n,8)*Math.max(e,8)/2;case Do:case Bo:case No:case Uo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Io:case oa:case Oo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Go:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ko:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case zo:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ho:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Vo:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Wo:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Xo:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case qo:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Yo:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Zo:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ko:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Qo:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case $o:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Jo:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case jo:case el:case tl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case nl:case il:return Math.ceil(n/4)*Math.ceil(e/4)*8;case la:case sl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Xp(n){switch(n){case un:case lh:return{byteLength:1,components:1};case or:case ch:case Wn:return{byteLength:2,components:1};case El:case bl:return{byteLength:2,components:4};case Vn:case yl:case Mn:return{byteLength:4,components:1};case uh:case hh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:xl}}));typeof window<"u"&&(window.__THREE__?Ne("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=xl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Bh(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function qp(n){const e=new WeakMap;function t(o,l){const u=o.array,h=o.usage,d=u.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,u,h),o.onUploadCallback();let m;if(u instanceof Float32Array)m=n.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)m=n.HALF_FLOAT;else if(u instanceof Uint16Array)m=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)m=n.SHORT;else if(u instanceof Uint32Array)m=n.UNSIGNED_INT;else if(u instanceof Int32Array)m=n.INT;else if(u instanceof Int8Array)m=n.BYTE;else if(u instanceof Uint8Array)m=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)m=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:m,bytesPerElement:u.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,u){const h=l.array,d=l.updateRanges;if(n.bindBuffer(u,o),d.length===0)n.bufferSubData(u,0,h);else{d.sort(s);let f=0;for(let m=1;m<d.length;m++){const v=d[f],p=d[m];p.start<=v.start+v.count+1?v.count=Math.max(v.count,p.start+p.count-v.start):(++f,d[f]=p)}d.length=f+1;for(let m=0,v=d.length;m<v;m++){const p=d[m];n.bufferSubData(u,p.start*h.BYTES_PER_ELEMENT,h,p.start,p.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o,l){return o.start-l.start}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function c(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const u=e.get(o);if(u===void 0)e.set(o,t(o,l));else if(u.version<o.version){if(u.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(u.buffer,o,l),u.version=o.version}}return{get:r,remove:a,update:c}}var Yp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zp=`#ifdef USE_ALPHAHASH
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
#endif`,Kp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$p=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Jp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jp=`#ifdef USE_AOMAP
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
#endif`,e0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,t0=`#ifdef USE_BATCHING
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
#endif`,n0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,i0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,s0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,r0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,a0=`#ifdef USE_IRIDESCENCE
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
#endif`,o0=`#ifdef USE_BUMPMAP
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
#endif`,l0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,c0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,u0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,h0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,d0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,f0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,p0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,m0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,g0=`#define PI 3.141592653589793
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
} // validated`,_0=`vec3 transformedNormal = objectNormal;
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
#endif`,v0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,M0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,S0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,A0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,x0="gl_FragColor = linearToOutputTexel( gl_FragColor );",y0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,E0=`#ifdef USE_ENVMAP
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
#endif`,b0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,R0=`#ifdef USE_ENVMAP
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
#endif`,T0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,w0=`#ifdef USE_ENVMAP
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
#endif`,C0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,F0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,P0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,L0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,D0=`#ifdef USE_GRADIENTMAP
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
}`,B0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,I0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,N0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,U0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,O0=`#ifdef USE_ANISOTROPY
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
#endif`,G0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,k0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,z0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,H0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,V0=`PhysicalMaterial material;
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
#endif`,W0=`uniform sampler2D dfgLUT;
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
}`,X0=`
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
#endif`,q0=`#if defined( RE_IndirectDiffuse )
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
#endif`,Y0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Z0=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,K0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Q0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,J0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,j0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,em=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,tm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,nm=`#if defined( USE_POINTS_UV )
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
#endif`,im=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,am=`#if defined( USE_MORPHCOLORS )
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
#endif`,om=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lm=`#ifdef USE_MORPHTARGETS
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
#endif`,cm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,um=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,hm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,mm=`#ifdef USE_NORMALMAP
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
#endif`,gm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_m=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Mm=`#ifdef USE_IRIDESCENCEMAP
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
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Am=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,xm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ym=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Em=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,bm=`#ifdef DITHERING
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
#endif`,Tm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Cm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
}`,Lm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Dm=`#ifdef USE_SKINNING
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
#endif`,Bm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Im=`#ifdef USE_SKINNING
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
#endif`,Nm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Um=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Om=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Gm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,km=`#ifdef USE_TRANSMISSION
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
#endif`,zm=`#ifdef USE_TRANSMISSION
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
#endif`,Hm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const qm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ym=`uniform sampler2D t2D;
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
}`,Zm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Km=`uniform float backgroundBlurriness;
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
}`,$m=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jm=`#include <common>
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
}`,jm=`#if DEPTH_PACKING == 3200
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
}`,eg=`#define DISTANCE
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
}`,tg=`#define DISTANCE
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
}`,ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ig=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`uniform float scale;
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
}`,rg=`uniform vec3 diffuse;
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
}`,ag=`#include <common>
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
}`,og=`uniform vec3 diffuse;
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
}`,lg=`#define LAMBERT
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
}`,cg=`#define LAMBERT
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
}`,ug=`#define MATCAP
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
}`,hg=`#define MATCAP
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
}`,dg=`#define NORMAL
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
}`,fg=`#define NORMAL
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
}`,pg=`#define PHONG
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
}`,mg=`#define PHONG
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
}`,gg=`#define STANDARD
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
}`,_g=`#define STANDARD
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
}`,vg=`#define TOON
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
}`,Mg=`#define TOON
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
}`,Sg=`uniform float size;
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
}`,Ag=`uniform vec3 diffuse;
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
}`,xg=`#include <common>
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
}`,yg=`uniform vec3 color;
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
}`,Eg=`uniform float rotation;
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
}`,bg=`uniform vec3 diffuse;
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
}`,Ve={alphahash_fragment:Yp,alphahash_pars_fragment:Zp,alphamap_fragment:Kp,alphamap_pars_fragment:Qp,alphatest_fragment:$p,alphatest_pars_fragment:Jp,aomap_fragment:jp,aomap_pars_fragment:e0,batching_pars_vertex:t0,batching_vertex:n0,begin_vertex:i0,beginnormal_vertex:s0,bsdfs:r0,iridescence_fragment:a0,bumpmap_pars_fragment:o0,clipping_planes_fragment:l0,clipping_planes_pars_fragment:c0,clipping_planes_pars_vertex:u0,clipping_planes_vertex:h0,color_fragment:d0,color_pars_fragment:f0,color_pars_vertex:p0,color_vertex:m0,common:g0,defaultnormal_vertex:_0,displacementmap_pars_vertex:v0,displacementmap_vertex:M0,emissivemap_fragment:S0,emissivemap_pars_fragment:A0,colorspace_fragment:x0,colorspace_pars_fragment:y0,envmap_fragment:E0,envmap_common_pars_fragment:b0,envmap_pars_fragment:R0,envmap_pars_vertex:T0,envmap_physical_pars_fragment:O0,envmap_vertex:w0,fog_vertex:C0,fog_pars_vertex:F0,fog_fragment:P0,fog_pars_fragment:L0,gradientmap_pars_fragment:D0,lightmap_pars_fragment:B0,lights_lambert_fragment:I0,lights_lambert_pars_fragment:N0,lights_pars_begin:U0,lights_toon_fragment:G0,lights_toon_pars_fragment:k0,lights_phong_fragment:z0,lights_phong_pars_fragment:H0,lights_physical_fragment:V0,lights_physical_pars_fragment:W0,lights_fragment_begin:X0,lights_fragment_maps:q0,lights_fragment_end:Y0,lightprobes_pars_fragment:Z0,logdepthbuf_fragment:K0,logdepthbuf_pars_fragment:Q0,logdepthbuf_pars_vertex:$0,logdepthbuf_vertex:J0,map_fragment:j0,map_pars_fragment:em,map_particle_fragment:tm,map_particle_pars_fragment:nm,metalnessmap_fragment:im,metalnessmap_pars_fragment:sm,morphinstance_vertex:rm,morphcolor_vertex:am,morphnormal_vertex:om,morphtarget_pars_vertex:lm,morphtarget_vertex:cm,normal_fragment_begin:um,normal_fragment_maps:hm,normal_pars_fragment:dm,normal_pars_vertex:fm,normal_vertex:pm,normalmap_pars_fragment:mm,clearcoat_normal_fragment_begin:gm,clearcoat_normal_fragment_maps:_m,clearcoat_pars_fragment:vm,iridescence_pars_fragment:Mm,opaque_fragment:Sm,packing:Am,premultiplied_alpha_fragment:xm,project_vertex:ym,dithering_fragment:Em,dithering_pars_fragment:bm,roughnessmap_fragment:Rm,roughnessmap_pars_fragment:Tm,shadowmap_pars_fragment:wm,shadowmap_pars_vertex:Cm,shadowmap_vertex:Fm,shadowmask_pars_fragment:Pm,skinbase_vertex:Lm,skinning_pars_vertex:Dm,skinning_vertex:Bm,skinnormal_vertex:Im,specularmap_fragment:Nm,specularmap_pars_fragment:Um,tonemapping_fragment:Om,tonemapping_pars_fragment:Gm,transmission_fragment:km,transmission_pars_fragment:zm,uv_pars_fragment:Hm,uv_pars_vertex:Vm,uv_vertex:Wm,worldpos_vertex:Xm,background_vert:qm,background_frag:Ym,backgroundCube_vert:Zm,backgroundCube_frag:Km,cube_vert:Qm,cube_frag:$m,depth_vert:Jm,depth_frag:jm,distance_vert:eg,distance_frag:tg,equirect_vert:ng,equirect_frag:ig,linedashed_vert:sg,linedashed_frag:rg,meshbasic_vert:ag,meshbasic_frag:og,meshlambert_vert:lg,meshlambert_frag:cg,meshmatcap_vert:ug,meshmatcap_frag:hg,meshnormal_vert:dg,meshnormal_frag:fg,meshphong_vert:pg,meshphong_frag:mg,meshphysical_vert:gg,meshphysical_frag:_g,meshtoon_vert:vg,meshtoon_frag:Mg,points_vert:Sg,points_frag:Ag,shadow_vert:xg,shadow_frag:yg,sprite_vert:Eg,sprite_frag:bg};class Ul extends Hn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new bh(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new pr(5,5,5),r=new Ci({name:"CubemapFromEquirect",uniforms:Es(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:nn,blending:_s});r.uniforms.tEquirect.value=t;const a=new jt(s,r),c=t.minFilter;return t.minFilter===As&&(t.minFilter=tn),new Nl(1,10,this).update(e,a),t.minFilter=c,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}}class Ih{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Nl(1,10,null),this._boxMesh=new jt(new pr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===wi||e.mapping===Xi?(this._cubemapMaterial===null&&(this._cubemapMaterial=au(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ru(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){const s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=au(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ru(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function da(n,e,t){return new Ul(n,{minFilter:As,generateMipmaps:e,type:Wn,colorSpace:ca,depthBuffer:t})}function Ls(n,e,t){return new Ci({name:n,uniforms:e,vertexShader:Ve.cube_vert,fragmentShader:t,side:nn,blending:_s,depthTest:!1,depthWrite:!1})}function ru(n){return Ls(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function au(n){return Ls(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const Rg=256,ou=256,Tg=512;class wg{constructor(e){this._cubeMapGenerator=new Ih(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){const s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(ol(6/r),16),Rg),c=Math.min(2*a,ou),o=2/c,l=2/a,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-o*o/6,0)),.25*l);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=da(a,!1,!1),i.texture.minFilter=tn);const h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Cg());const d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/c),d.sourceSize.value=c,d.radius.value=a>16?Math.ceil(4*u/o):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,s=e.mapping===wi||e.mapping===Xi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ol(s),ou),Tg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=da(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function Cg(){return Ls("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const pe={common:{diffuse:{value:new Oe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ie}},envmap:{envMap:{value:null},envMapRotation:{value:new Ie},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ie},normalScale:{value:new We(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Oe(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Oe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0},uvTransform:{value:new Ie}},sprite:{diffuse:{value:new Oe(16777215)},opacity:{value:1},center:{value:new We(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}}},kn={basic:{uniforms:$t([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:Ve.meshbasic_vert,fragmentShader:Ve.meshbasic_frag},lambert:{uniforms:$t([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Oe(0)},envMapIntensity:{value:1}}]),vertexShader:Ve.meshlambert_vert,fragmentShader:Ve.meshlambert_frag},phong:{uniforms:$t([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Oe(0)},specular:{value:new Oe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ve.meshphong_vert,fragmentShader:Ve.meshphong_frag},standard:{uniforms:$t([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new Oe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag},toon:{uniforms:$t([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new Oe(0)}}]),vertexShader:Ve.meshtoon_vert,fragmentShader:Ve.meshtoon_frag},matcap:{uniforms:$t([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:Ve.meshmatcap_vert,fragmentShader:Ve.meshmatcap_frag},points:{uniforms:$t([pe.points,pe.fog]),vertexShader:Ve.points_vert,fragmentShader:Ve.points_frag},dashed:{uniforms:$t([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ve.linedashed_vert,fragmentShader:Ve.linedashed_frag},depth:{uniforms:$t([pe.common,pe.displacementmap]),vertexShader:Ve.depth_vert,fragmentShader:Ve.depth_frag},normal:{uniforms:$t([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:Ve.meshnormal_vert,fragmentShader:Ve.meshnormal_frag},sprite:{uniforms:$t([pe.sprite,pe.fog]),vertexShader:Ve.sprite_vert,fragmentShader:Ve.sprite_frag},background:{uniforms:{uvTransform:{value:new Ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ve.background_vert,fragmentShader:Ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ie}},vertexShader:Ve.backgroundCube_vert,fragmentShader:Ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ve.cube_vert,fragmentShader:Ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ve.equirect_vert,fragmentShader:Ve.equirect_frag},distance:{uniforms:$t([pe.common,pe.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ve.distance_vert,fragmentShader:Ve.distance_frag},shadow:{uniforms:$t([pe.lights,pe.fog,{color:{value:new Oe(0)},opacity:{value:1}}]),vertexShader:Ve.shadow_vert,fragmentShader:Ve.shadow_frag}};kn.physical={uniforms:$t([kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ie},clearcoatNormalScale:{value:new We(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ie},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ie},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ie},sheen:{value:0},sheenColor:{value:new Oe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ie},transmissionSamplerSize:{value:new We},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ie},attenuationDistance:{value:0},attenuationColor:{value:new Oe(0)},specularColor:{value:new Oe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ie},anisotropyVector:{value:new We},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ie}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag};const Vr={r:0,b:0,g:0},Fg=new ut,Nh=new Ie;Nh.set(-1,0,0,0,1,0,0,0,1);function Pg(n,e,t,i,s,r){const a=new Oe(0);let c=s===!0?0:1,o,l,u=null,h=0,d=null,f=new WeakMap,m=null;function v(R){let b=R.isScene===!0?R.background:null;if(b&&b.isTexture){const g=b.mapping;(g===wi||g===Xi||g===$r||g===Jr)&&R.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=p(R):b=e.get(b)}return b}function p(R){const b=R.background;let g=f.get(R);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},f.set(R,g));const S=R.backgroundBlurriness;if(g.texture!==b||g.version!==b.pmremVersion||g.blurriness!==S){const C=b.image;if(!(C&&(b.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;m===null&&(m=new wg(n)),g.renderTarget=m.fromTexture(b,S,g.renderTarget),g.texture!==b&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),b.addEventListener("dispose",g.onTextureDispose),g.texture=b),g.version=b.pmremVersion,g.blurriness=S}return g.renderTarget.texture}function _(R){let b=!1;const g=v(R);g===null?E(a,c):g&&g.isColor&&(E(g,1),b=!0);const S=n.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function M(R,b){const g=v(b);g&&g.isCubeTexture?(l===void 0&&(l=new jt(new pr(1,1,1),new Ci({name:"BackgroundCubeMaterial",uniforms:Es(kn.backgroundCube.uniforms),vertexShader:kn.backgroundCube.vertexShader,fragmentShader:kn.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,C,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=g,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Fg.makeRotationFromEuler(b.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Nh),l.material.toneMapped=Je.getTransfer(g.colorSpace)!==ct,(u!==g||h!==g.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=g,h=g.version,d=n.toneMapping),l.layers.enableAll(),R.unshift(l,l.geometry,l.material,0,0,null)):g&&g.isTexture&&(o===void 0&&(o=new jt(new Ma(2,2),new Ci({name:"BackgroundMaterial",uniforms:Es(kn.background.uniforms),vertexShader:kn.background.vertexShader,fragmentShader:kn.background.fragmentShader,side:Wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),Object.defineProperty(o.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(o)),o.material.uniforms.t2D.value=g,o.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,o.material.toneMapped=Je.getTransfer(g.colorSpace)!==ct,g.matrixAutoUpdate===!0&&g.updateMatrix(),o.material.uniforms.uvTransform.value.copy(g.matrix),(u!==g||h!==g.version||d!==n.toneMapping)&&(o.material.needsUpdate=!0,u=g,h=g.version,d=n.toneMapping),o.layers.enableAll(),R.unshift(o,o.geometry,o.material,0,0,null))}function E(R,b){R.getRGB(Vr,wh(n)),t.buffers.color.setClear(Vr.r,Vr.g,Vr.b,b,r)}function y(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0),f=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(R,b=1){a.set(R),c=b,E(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(R){c=R,E(a,c)},render:_,addToRenderList:M,dispose:y}}function Lg(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null);let r=s,a=!1;function c(P,B,L,N,k){let Q=!1;const U=h(P,N,L,B);r!==U&&(r=U,l(r.object)),Q=f(P,N,L,k),Q&&m(P,N,L,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(Q||a)&&(a=!1,y(P,B,L,N),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function o(){return n.createVertexArray()}function l(P){return n.bindVertexArray(P)}function u(P){return n.deleteVertexArray(P)}function h(P,B,L,N){const k=N.wireframe===!0;let Q=i[B.id];Q===void 0&&(Q={},i[B.id]=Q);const U=P.isInstancedMesh===!0?P.id:0;let J=Q[U];J===void 0&&(J={},Q[U]=J);let X=J[L.id];X===void 0&&(X={},J[L.id]=X);let j=X[k];return j===void 0&&(j=d(o()),X[k]=j),j}function d(P){const B=[],L=[],N=[];for(let k=0;k<t;k++)B[k]=0,L[k]=0,N[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:L,attributeDivisors:N,object:P,attributes:{},index:null}}function f(P,B,L,N){const k=r.attributes,Q=B.attributes;let U=0;const J=L.getAttributes();for(const X in J)if(J[X].location>=0){const me=k[X];let Se=Q[X];if(Se===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(Se=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(Se=P.instanceColor)),me===void 0||me.attribute!==Se||Se&&me.data!==Se.data)return!0;U++}return r.attributesNum!==U||r.index!==N}function m(P,B,L,N){const k={},Q=B.attributes;let U=0;const J=L.getAttributes();for(const X in J)if(J[X].location>=0){let me=Q[X];me===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(me=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(me=P.instanceColor));const Se={};Se.attribute=me,me&&me.data&&(Se.data=me.data),k[X]=Se,U++}r.attributes=k,r.attributesNum=U,r.index=N}function v(){const P=r.newAttributes;for(let B=0,L=P.length;B<L;B++)P[B]=0}function p(P){_(P,0)}function _(P,B){const L=r.newAttributes,N=r.enabledAttributes,k=r.attributeDivisors;L[P]=1,N[P]===0&&(n.enableVertexAttribArray(P),N[P]=1),k[P]!==B&&(n.vertexAttribDivisor(P,B),k[P]=B)}function M(){const P=r.newAttributes,B=r.enabledAttributes;for(let L=0,N=B.length;L<N;L++)B[L]!==P[L]&&(n.disableVertexAttribArray(L),B[L]=0)}function E(P,B,L,N,k,Q,U){U===!0?n.vertexAttribIPointer(P,B,L,k,Q):n.vertexAttribPointer(P,B,L,N,k,Q)}function y(P,B,L,N){v();const k=N.attributes,Q=L.getAttributes(),U=B.defaultAttributeValues;for(const J in Q){const X=Q[J];if(X.location>=0){let j=k[J];if(j===void 0&&(J==="instanceMatrix"&&P.instanceMatrix&&(j=P.instanceMatrix),J==="instanceColor"&&P.instanceColor&&(j=P.instanceColor)),j!==void 0){const me=j.normalized,Se=j.itemSize,Xe=e.get(j);if(Xe===void 0)continue;const K=Xe.buffer,ge=Xe.type,xe=Xe.bytesPerElement,Ce=ge===n.INT||ge===n.UNSIGNED_INT||j.gpuType===yl;if(j.isInterleavedBufferAttribute){const _e=j.data,Ue=_e.isInterleavedBuffer===!0?_e.stride:_e.itemSize,Pt=j.offset;if(_e.isInstancedInterleavedBuffer||_e.isInstancedBufferAttribute){for(let Fe=0;Fe<X.locationSize;Fe++)_(X.location+Fe,_e.meshPerAttribute);P.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=_e.meshPerAttribute*_e.count)}else for(let Fe=0;Fe<X.locationSize;Fe++)p(X.location+Fe);n.bindBuffer(n.ARRAY_BUFFER,K);for(let Fe=0;Fe<X.locationSize;Fe++)E(X.location+Fe,Se/X.locationSize,ge,me,Ue*xe,(Pt+Se/X.locationSize*Fe)*xe,Ce)}else{if(j.isInstancedBufferAttribute){for(let _e=0;_e<X.locationSize;_e++)_(X.location+_e,j.meshPerAttribute);P.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let _e=0;_e<X.locationSize;_e++)p(X.location+_e);n.bindBuffer(n.ARRAY_BUFFER,K);for(let _e=0;_e<X.locationSize;_e++)E(X.location+_e,Se/X.locationSize,ge,me,Se*xe,Se/X.locationSize*_e*xe,Ce)}}else if(U!==void 0){const me=U[J];if(me!==void 0)switch(me.length){case 2:n.vertexAttrib2fv(X.location,me);break;case 3:n.vertexAttrib3fv(X.location,me);break;case 4:n.vertexAttrib4fv(X.location,me);break;default:n.vertexAttrib1fv(X.location,me)}}}}M()}function R(){C();for(const P in i){const B=i[P];for(const L in B){const N=B[L];for(const k in N){const Q=N[k];for(const U in Q)u(Q[U].object),delete Q[U];delete N[k]}}delete i[P]}}function b(P){if(i[P.id]===void 0)return;const B=i[P.id];for(const L in B){const N=B[L];for(const k in N){const Q=N[k];for(const U in Q)u(Q[U].object),delete Q[U];delete N[k]}}delete i[P.id]}function g(P){for(const B in i){const L=i[B];for(const N in L){const k=L[N];if(k[P.id]===void 0)continue;const Q=k[P.id];for(const U in Q)u(Q[U].object),delete Q[U];delete k[P.id]}}}function S(P){for(const B in i){const L=i[B],N=P.isInstancedMesh===!0?P.id:0,k=L[N];if(k!==void 0){for(const Q in k){const U=k[Q];for(const J in U)u(U[J].object),delete U[J];delete k[Q]}delete L[N],Object.keys(L).length===0&&delete i[B]}}}function C(){w(),a=!0,r!==s&&(r=s,l(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:c,reset:C,resetDefaultState:w,dispose:R,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:g,initAttributes:v,enableAttribute:p,disableUnusedAttributes:M}}function Dg(n,e,t){let i;function s(o){i=o}function r(o,l){n.drawArrays(i,o,l),t.update(l,i,1)}function a(o,l,u){u!==0&&(n.drawArraysInstanced(i,o,l,u),t.update(l,i,u))}function c(o,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,o,0,l,0,u);let d=0;for(let f=0;f<u;f++)d+=l[f];t.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=c}function Bg(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const g=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(g){return!(g!==zn&&i.convert(g)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function c(g){const S=g===Wn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==un&&g!==Mn&&!S&&i.convert(g)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function o(g){if(g==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const u=o(l);u!==l&&(Ne("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&Ne("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&Ne("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),R=n.getParameter(n.MAX_SAMPLES),b=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:c,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:p,maxAttributes:_,maxVertexUniforms:M,maxVaryings:E,maxFragmentUniforms:y,maxSamples:R,samples:b}}function Ig(n){const e=this;let t=null,i=0,s=!1,r=!1;const a=new mi,c=new Ie,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||i!==0||s;return s=d,i=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){const m=h.clippingPlanes,v=h.clipIntersection,p=h.clipShadows,_=n.get(h);if(!s||m===null||m.length===0||r&&!p)r?u(null):l();else{const M=r?0:i,E=M*4;let y=_.clippingState||null;o.value=y,y=u(m,d,E,f);for(let R=0;R!==E;++R)y[R]=t[R];_.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function l(){o.value!==t&&(o.value=t,o.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(h,d,f,m){const v=h!==null?h.length:0;let p=null;if(v!==0){if(p=o.value,m!==!0||p===null){const _=f+v*4,M=d.matrixWorldInverse;c.getNormalMatrix(M),(p===null||p.length<_)&&(p=new Float32Array(_));for(let E=0,y=f;E!==v;++E,y+=4)a.copy(h[E]).applyMatrix4(M,c),a.normal.toArray(p,y),p[y+3]=a.constant}o.value=p,o.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}const lu=256,Ng=3,Ug=20,Uh=256,Oh=16,Og=3,Gg=new z,kg=new Oe;class fa{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ih(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){const{size:a=256,position:c=Gg}=r,o=this._renderer;this._setSize(a);const l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const h=o.autoClear,d=o.autoClearColor,f=o.autoClearDepth,m=o.autoClearStencil,v=e.background;o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,v===null&&(e.background=o.getClearColor(kg));const p=new Nl(i,s,u);return p.position.copy(c),p.update(o,e),o.autoClear=h,o.autoClearColor=d,o.autoClearDepth=f,o.autoClearStencil=m,e.background=v,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(lu,ol(e))}_fromTexture(e,t){e.mapping===wi||e.mapping===Xi?this._setSize(e.image.length===0?lu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const e=this._cubeSize,t=da(e,!1,!1),i=Math.log2(e)-Ng;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=da(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=zg(),this._integrationMaterial=Hg());const t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Oh);for(let a=0;a<=i;a++){const c=fa.lodToRoughness(a,i);if(a>i-Og)r.roughness.value=c,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const o=c>0?Math.log2(t)+.5*Math.log2(6/(Uh*Math.pow(c,4)))+.5:0;s.roughness.value=c,s.lodBias.value=o,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Vg());const i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}}function zg(){return Ls("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Uh}u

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
	`)}function Hg(){return Ls("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Oh}},`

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
	`)}function Vg(){return Ls("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ug}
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
	`)}function Wg(n){let e=new WeakMap,t=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===$r||f===Jr)if(e.has(d)){const m=e.get(d).texture;return c(m,d.mapping)}else{const m=d.image;if(m&&m.height>0){const v=new Ul(m.height);return v.fromEquirectangularTexture(n,d),e.set(d,v),d.addEventListener("dispose",l),c(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){const f=d.mapping,m=f===$r||f===Jr,v=f===wi||f===Xi;if(m||v){let p=t.get(d);const _=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==_)return i===null&&(i=new fa(n)),p=m?i.fromEquirectangular(d,p):i.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),p.texture;if(p!==void 0)return p.texture;{const M=d.image;return m&&M&&M.height>0||v&&M&&o(M)?(i===null&&(i=new fa(n)),p=m?i.fromEquirectangular(d):i.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),d.addEventListener("dispose",u),p.texture):null}}}return d}function c(d,f){return f===$r?d.mapping=wi:f===Jr&&(d.mapping=Xi),d}function o(d){let f=0;const m=6;for(let v=0;v<m;v++)d[v]!==void 0&&f++;return f===m}function l(d){const f=d.target;f.removeEventListener("dispose",l);const m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(d){const f=d.target;f.removeEventListener("dispose",u);const m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:h}}function Xg(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&ti("WebGLRenderer: "+i+" extension not supported."),s}}}function qg(n,e,t,i){const s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function c(m){o(m.target)}function o(m){m.index!==null&&e.remove(m.index);for(const p in m.attributes)e.remove(m.attributes[p]);m.removeEventListener("dispose",c),delete s[m.id],a.unregister(m);const v=r.get(m);v&&(e.remove(v),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function l(m,v){return s[v.id]!==void 0||(v.addEventListener("dispose",c),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function u(m){const v=m.attributes;for(const p in v)e.update(v[p],n.ARRAY_BUFFER)}function h(m){const v=m.index,p=m.attributes.position;let _=0;if(p===void 0)return;const M=v!==null?v.count:p.count-1,E=p.count>=65535?xh:Ah,y=new E(Math.ceil(M/3)*6,1),R=y.array;if(v!==null){const g=v.array;_=v.version;for(let S=0,C=0;S<M;S+=3){const w=g[S+0],P=g[S+1],B=g[S+2];R[C++]=w,R[C++]=P,R[C++]=P,R[C++]=B,R[C++]=B,R[C++]=w}}else{_=p.version;for(let g=0,S=0;g<M;g+=3){const C=g+0,w=g+1,P=g+2;R[S++]=C,R[S++]=w,R[S++]=w,R[S++]=P,R[S++]=P,R[S++]=C}}y.version=_;const b=r.get(m);b&&e.remove(b),r.set(m,y)}function d(m){const v=r.get(m);if(v){const p=m.index;p!==null&&v.version<p.version&&h(m)}else h(m);return r.get(m)}function f(){for(const m in s){const v=s[m].deref();v!==void 0&&o(v)}}return{get:l,update:u,getWireframeAttribute:d,dispose:f}}function Yg(n,e,t){let i;function s(h){i=h}let r,a;function c(h){r=h.type,a=h.bytesPerElement}function o(h,d){n.drawElements(i,d,r,h*a),t.update(d,i,1)}function l(h,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,h*a,f),t.update(d,i,f))}function u(h,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,h,0,f);let v=0;for(let p=0;p<f;p++)v+=d[p];t.update(v,i,1)}this.setMode=s,this.setIndex=c,this.render=o,this.renderInstances=l,this.renderMultiDraw=u}function Zg(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,c){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=c*(r/3);break;case n.LINES:t.lines+=c*(r/2);break;case n.LINE_STRIP:t.lines+=c*(r-1);break;case n.LINE_LOOP:t.lines+=c*r;break;case n.POINTS:t.points+=c*r;break;default:rt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Kg(n,e,t){const i=new WeakMap,s=new _t;function r(a,c,o){const l=a.morphTargetInfluences,u=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,h=u!==void 0?u.length:0;let d=i.get(c);if(d===void 0||d.count!==h){let w=function(){S.dispose(),i.delete(c),c.removeEventListener("dispose",w)};var f=w;d!==void 0&&d.texture.dispose();const m=c.morphAttributes.position!==void 0,v=c.morphAttributes.normal!==void 0,p=c.morphAttributes.color!==void 0,_=c.morphAttributes.position||[],M=c.morphAttributes.normal||[],E=c.morphAttributes.color||[];let y=0;m===!0&&(y=1),v===!0&&(y=2),p===!0&&(y=3);let R=c.attributes.position.count*y,b=1;R>e.maxTextureSize&&(b=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const g=new Float32Array(R*b*4*h),S=new vh(g,R,b,h);S.type=Mn,S.needsUpdate=!0;const C=y*4;for(let P=0;P<h;P++){const B=_[P],L=M[P],N=E[P],k=R*b*4*P;for(let Q=0;Q<B.count;Q++){const U=Q*C;m===!0&&(s.fromBufferAttribute(B,Q),g[k+U+0]=s.x,g[k+U+1]=s.y,g[k+U+2]=s.z,g[k+U+3]=0),v===!0&&(s.fromBufferAttribute(L,Q),g[k+U+4]=s.x,g[k+U+5]=s.y,g[k+U+6]=s.z,g[k+U+7]=0),p===!0&&(s.fromBufferAttribute(N,Q),g[k+U+8]=s.x,g[k+U+9]=s.y,g[k+U+10]=s.z,g[k+U+11]=N.itemSize===4?s.w:1)}}d={count:h,texture:S,size:new We(R,b)},i.set(c,d),c.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let m=0;for(let p=0;p<l.length;p++)m+=l[p];const v=c.morphTargetsRelative?1:1-m;o.getUniforms().setValue(n,"morphTargetBaseInfluence",v),o.getUniforms().setValue(n,"morphTargetInfluences",l)}o.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),o.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function Qg(n,e,t,i,s){let r=new WeakMap;function a(l){const u=s.render.frame,h=l.geometry,d=e.get(l,h);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),r.get(l)!==u&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){const f=l.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function c(){r=new WeakMap}function o(l){const u=l.target;u.removeEventListener("dispose",o),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:c}}const $g={[eh]:"LINEAR_TONE_MAPPING",[th]:"REINHARD_TONE_MAPPING",[nh]:"CINEON_TONE_MAPPING",[ih]:"ACES_FILMIC_TONE_MAPPING",[rh]:"AGX_TONE_MAPPING",[ah]:"NEUTRAL_TONE_MAPPING",[sh]:"CUSTOM_TONE_MAPPING"};function Jg(n,e,t,i,s,r){const a=new Hn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let c=null,o=null,l=null;const u=new xn;u.setAttribute("position",new Et([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Et([0,2,0,0,2,0],2));const h=new Op({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new jt(u,h),f=new Dh(-1,1,1,-1,0,1);let m=null,v=null,p=!1,_,M=null,E=[],y=!1,R=performance.now();this.setSize=function(b,g){a.setSize(b,g),c!==null&&c.setSize(b,g),o!==null&&o.setSize(b,g);for(let S=0;S<E.length;S++){const C=E[S];C.setSize&&C.setSize(b,g)}},this.setEffects=function(b){E=b,y=E.length>0&&E[0].isRenderPass===!0;const g=a.width,S=a.height;E.length>0&&c===null&&(c=new Hn(g,S,{type:Wn,depthBuffer:!1,stencilBuffer:!1}),o=new Hn(g,S,{type:Wn,depthBuffer:!1,stencilBuffer:!1}));const C=s===!0&&E.some(w=>w.needsDepthTexture===!0);C!==(a.depthTexture!==null)&&(C===!0&&l===null&&(l=new ys(g,S),r===!0&&(l.format=$n,l.type=xs)),a.dispose(),a.depthTexture=C?l:null,a.resolveDepthBuffer=C,a.storeMultisampledDepthBuffer=C);for(let w=0;w<E.length;w++){const P=E[w];P.setSize&&P.setSize(g,S),C&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(b,g){if(p||b.toneMapping===si&&E.length===0)return!1;if(M=g,g!==null){const S=g.width,C=g.height;(a.width!==S||a.height!==C)&&this.setSize(S,C)}return y===!1&&b.setRenderTarget(a),_=b.toneMapping,b.toneMapping=si,!0},this.hasRenderPass=function(){return y},this.end=function(b){b.toneMapping=_,p=!0;const g=performance.now(),S=(g-R)/1e3;R=g;let C=a,w=c;for(let P=0;P<E.length;P++){const B=E[P];B.enabled!==!1&&(B.render(b,w,C,S),B.needsSwap!==!1&&(C=w,w=w===c?o:c))}if(m!==b.outputColorSpace||v!==b.toneMapping){m=b.outputColorSpace,v=b.toneMapping,h.defines={},Je.getTransfer(m)===ct&&(h.defines.SRGB_TRANSFER="");const P=$g[v];P&&(h.defines[P]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=C.texture,b.setRenderTarget(M),b.render(d,f),M=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),c!==null&&c.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const Gh=new Kt,kh=new ys(1,1),zh=new Rh(1),Hh=new vh,Vh=new pp,Wh=new bh,cu=[],uu=[],hu=new Float32Array(16),du=new Float32Array(9),fu=new Float32Array(4);function Ds(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=cu[s];if(r===void 0&&(r=new Float32Array(s),cu[s]=r),e!==0){i.toArray(r,0);for(let a=1,c=0;a!==e;++a)c+=t,n[a].toArray(r,c)}return r}function Gt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function kt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Aa(n,e){let t=uu[e];t===void 0&&(t=new Int32Array(e),uu[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function jg(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function e_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Gt(t,e))return;n.uniform2fv(this.addr,e),kt(t,e)}}function t_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Gt(t,e))return;n.uniform3fv(this.addr,e),kt(t,e)}}function n_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Gt(t,e))return;n.uniform4fv(this.addr,e),kt(t,e)}}function i_(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Gt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),kt(t,e)}else{if(Gt(t,i))return;fu.set(i),n.uniformMatrix2fv(this.addr,!1,fu),kt(t,i)}}function s_(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Gt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),kt(t,e)}else{if(Gt(t,i))return;du.set(i),n.uniformMatrix3fv(this.addr,!1,du),kt(t,i)}}function r_(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Gt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),kt(t,e)}else{if(Gt(t,i))return;hu.set(i),n.uniformMatrix4fv(this.addr,!1,hu),kt(t,i)}}function a_(n,e){const t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function o_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Gt(t,e))return;n.uniform2iv(this.addr,e),kt(t,e)}}function l_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Gt(t,e))return;n.uniform3iv(this.addr,e),kt(t,e)}}function c_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Gt(t,e))return;n.uniform4iv(this.addr,e),kt(t,e)}}function u_(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function h_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Gt(t,e))return;n.uniform2uiv(this.addr,e),kt(t,e)}}function d_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Gt(t,e))return;n.uniform3uiv(this.addr,e),kt(t,e)}}function f_(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Gt(t,e))return;n.uniform4uiv(this.addr,e),kt(t,e)}}function xa(n){return n.version===0&&(n.compareFunction=gh,n.needsUpdate=!0),n}function p_(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=xa(kh):r=Gh,t.setTexture2D(e||r,s)}function m_(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Vh,s)}function g_(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=xa(zh):r=Wh,t.setTextureCube(e||r,s)}function __(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Hh,s)}function v_(n){switch(n){case 5126:return jg;case 35664:return e_;case 35665:return t_;case 35666:return n_;case 35674:return i_;case 35675:return s_;case 35676:return r_;case 5124:case 35670:return a_;case 35667:case 35671:return o_;case 35668:case 35672:return l_;case 35669:case 35673:return c_;case 5125:return u_;case 36294:return h_;case 36295:return d_;case 36296:return f_;case 35678:case 36198:case 36298:case 36306:case 35682:return p_;case 35679:case 36299:case 36307:return m_;case 35680:case 36300:case 36308:case 36293:return g_;case 36289:case 36303:case 36311:case 36292:return __}}function M_(n,e){n.uniform1fv(this.addr,e)}function S_(n,e){const t=Ds(e,this.size,2);n.uniform2fv(this.addr,t)}function A_(n,e){const t=Ds(e,this.size,3);n.uniform3fv(this.addr,t)}function x_(n,e){const t=Ds(e,this.size,4);n.uniform4fv(this.addr,t)}function y_(n,e){const t=Ds(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function E_(n,e){const t=Ds(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function b_(n,e){const t=Ds(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function R_(n,e){n.uniform1iv(this.addr,e)}function T_(n,e){n.uniform2iv(this.addr,e)}function w_(n,e){n.uniform3iv(this.addr,e)}function C_(n,e){n.uniform4iv(this.addr,e)}function F_(n,e){n.uniform1uiv(this.addr,e)}function P_(n,e){n.uniform2uiv(this.addr,e)}function L_(n,e){n.uniform3uiv(this.addr,e)}function D_(n,e){n.uniform4uiv(this.addr,e)}function B_(n,e,t){const i=this.cache,s=e.length,r=Aa(t,s);Gt(i,r)||(n.uniform1iv(this.addr,r),kt(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=xa(kh):a=Gh;for(let c=0;c!==s;++c)t.setTexture2D(e[c]||a,r[c])}function I_(n,e,t){const i=this.cache,s=e.length,r=Aa(t,s);Gt(i,r)||(n.uniform1iv(this.addr,r),kt(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Vh,r[a])}function N_(n,e,t){const i=this.cache,s=e.length,r=Aa(t,s);Gt(i,r)||(n.uniform1iv(this.addr,r),kt(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=xa(zh):a=Wh;for(let c=0;c!==s;++c)t.setTextureCube(e[c]||a,r[c])}function U_(n,e,t){const i=this.cache,s=e.length,r=Aa(t,s);Gt(i,r)||(n.uniform1iv(this.addr,r),kt(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Hh,r[a])}function O_(n){switch(n){case 5126:return M_;case 35664:return S_;case 35665:return A_;case 35666:return x_;case 35674:return y_;case 35675:return E_;case 35676:return b_;case 5124:case 35670:return R_;case 35667:case 35671:return T_;case 35668:case 35672:return w_;case 35669:case 35673:return C_;case 5125:return F_;case 36294:return P_;case 36295:return L_;case 36296:return D_;case 35678:case 36198:case 36298:case 36306:case 35682:return B_;case 35679:case 36299:case 36307:return I_;case 35680:case 36300:case 36308:case 36293:return N_;case 36289:case 36303:case 36311:case 36292:return U_}}class G_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=v_(t.type)}}class k_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=O_(t.type)}}class z_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const c=s[r];c.setValue(e,t[c.id],i)}}}const uo=/(\w+)(\])?(\[|\.)?/g;function pu(n,e){n.seq.push(e),n.map[e.id]=e}function H_(n,e,t){const i=n.name,s=i.length;for(uo.lastIndex=0;;){const r=uo.exec(i),a=uo.lastIndex;let c=r[1];const o=r[2]==="]",l=r[3];if(o&&(c=c|0),l===void 0||l==="["&&a+2===s){pu(t,l===void 0?new G_(c,n,e):new k_(c,n,e));break}else{let h=t.map[c];h===void 0&&(h=new z_(c),pu(t,h)),t=h}}}class ia{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const c=e.getActiveUniform(t,a),o=e.getUniformLocation(t,c.name);H_(c,o,this)}const s=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){const c=t[r],o=i[c.id];o.needsUpdate!==!1&&c.setValue(e,o.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&i.push(a)}return i}}function mu(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const V_=37297;let W_=0;function X_(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const c=a+1;i.push(`${c===e?">":" "} ${c}: ${t[a]}`)}return i.join(`
`)}const gu=new Ie;function q_(n){Je._getMatrix(gu,Je.workingColorSpace,n);const e=`mat3( ${gu.elements.map(t=>t.toFixed(4))} )`;switch(Je.getTransfer(n)){case ua:return[e,"LinearTransferOETF"];case ct:return[e,"sRGBTransferOETF"];default:return Ne("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function _u(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const c=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+X_(n.getShaderSource(e),c)}else return r}function Y_(n,e){const t=q_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Z_={[eh]:"Linear",[th]:"Reinhard",[nh]:"Cineon",[ih]:"ACESFilmic",[rh]:"AgX",[ah]:"Neutral",[sh]:"Custom"};function K_(n,e){const t=Z_[e];return t===void 0?(Ne("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Wr=new z;function Q_(){Je.getLuminanceCoefficients(Wr);const n=Wr.x.toFixed(4),e=Wr.y.toFixed(4),t=Wr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function $_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ks).join(`
`)}function J_(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function j_(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),a=r.name;let c=1;r.type===n.FLOAT_MAT2&&(c=2),r.type===n.FLOAT_MAT3&&(c=3),r.type===n.FLOAT_MAT4&&(c=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:c}}return t}function Ks(n){return n!==""}function vu(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Mu(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const e1=/^[ \t]*#include +<([\w\d./]+)>/gm;function ll(n){return n.replace(e1,t1)}function t1(n,e){const t=Ve[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return ll(t)}const n1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Su(n){return n.replace(n1,i1)}function i1(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Au(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const s1={[Qr]:"SHADOWMAP_TYPE_PCF",[Zs]:"SHADOWMAP_TYPE_VSM"};function r1(n){return s1[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const a1={[Xi]:"ENVMAP_MODE_REFRACTION"};function o1(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":a1[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const l1={[ju]:"ENVMAP_BLENDING_MULTIPLY",[Wf]:"ENVMAP_BLENDING_MIX",[Xf]:"ENVMAP_BLENDING_ADD"};function c1(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":l1[n.combine]||"ENVMAP_BLENDING_NONE"}function u1(n,e,t,i){const s=n.getContext(),r=t.defines;let a=t.vertexShader,c=t.fragmentShader;const o=r1(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=o1(t),h=c1(t),d=$_(t),f=J_(r),m=s.createProgram();let v,p,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Ks).join(`
`),v.length>0&&(v+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Ks).join(`
`),p.length>0&&(p+=`
`)):(v=[Au(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ks).join(`
`),p=[Au(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==si?"#define TONE_MAPPING":"",t.toneMapping!==si?Ve.tonemapping_pars_fragment:"",t.toneMapping!==si?K_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ve.colorspace_pars_fragment,Y_("linearToOutputTexel",t.outputColorSpace),Q_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ks).join(`
`)),a=ll(a),a=vu(a,t),a=Mu(a,t),c=ll(c),c=vu(c,t),c=Mu(c,t),a=Su(a),c=Su(c),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,p=["#define varying in",t.glslVersion===wc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=_+v+a,E=_+p+c,y=mu(s,s.VERTEX_SHADER,M),R=mu(s,s.FRAGMENT_SHADER,E);s.attachShader(m,y),s.attachShader(m,R),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function b(w){if(n.debug.checkShaderErrors){const P=s.getProgramInfoLog(m)||"",B=s.getShaderInfoLog(y)||"",L=s.getShaderInfoLog(R)||"",N=P.trim(),k=B.trim(),Q=L.trim();let U=!0,J=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,y,R);else{const X=_u(s,y,"vertex"),j=_u(s,R,"fragment");rt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+N+`
`+X+`
`+j)}else N!==""?Ne("WebGLProgram: Program Info Log:",N):(k===""||Q==="")&&(J=!1);J&&(w.diagnostics={runnable:U,programLog:N,vertexShader:{log:k,prefix:v},fragmentShader:{log:Q,prefix:p}})}s.deleteShader(y),s.deleteShader(R),g=new ia(s,m),S=j_(s,m)}let g;this.getUniforms=function(){return g===void 0&&b(this),g};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(m,V_)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=W_++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=y,this.fragmentShader=R,this}let h1=0;class d1{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new f1(e),t.set(e,i)),i}}class f1{constructor(e){this.id=h1++,this.code=e,this.usedTimes=0}}function p1(n){return n===qi||n===oa||n===la}function m1(n,e,t,i,s,r){const a=new Mh,c=new d1,o=new Set,l=[],u=new Map,h=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(g){return o.add(g),g===0?"uv":`uv${g}`}function m(g,S,C,w,P,B){const L=w.fog,N=P.geometry,k=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?w.environment:null,Q=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,U=e.get(g.envMap||k,Q),J=d[g.type];let X=i.precision;g.precision!==null&&(X=i.getMaxPrecision(g.precision),X!==g.precision&&Ne("WebGLProgram.getParameters:",g.precision,"not supported, using",X,"instead."));const j=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,me=j!==void 0?j.length:0;let Se=0;N.morphAttributes.position!==void 0&&(Se=1),N.morphAttributes.normal!==void 0&&(Se=2),N.morphAttributes.color!==void 0&&(Se=3);let Xe,K,ge,xe;if(J){const fe=kn[J];Xe=fe.vertexShader,K=fe.fragmentShader}else{Xe=g.vertexShader,K=g.fragmentShader;const fe=c.getVertexShaderStage(g),He=c.getFragmentShaderStage(g);c.update(g,fe,He),ge=fe.id,xe=He.id}const Ce=n.getRenderTarget(),_e=n.state.buffers.depth.getReversed(),Ue=P.isInstancedMesh===!0,Pt=P.isBatchedMesh===!0,Fe=!!g.map,ot=!!g.matcap,vt=!!U,Ze=vt&&U.isPMREMTexture===!0,Vt=!!g.aoMap,bt=!!g.lightMap,fn=!!g.bumpMap&&g.wireframe===!1,Mt=!!g.normalMap,yn=!!g.displacementMap,Wt=!!g.emissiveMap,rn=!!g.metalnessMap,pn=!!g.roughnessMap,mn=g.anisotropy>0,I=g.clearcoat>0,gn=g.diffuseRoughness>0,St=g.dispersion>0,At=g.retroreflectivity>0,ae=g.iridescence>0,Bt=g.sheen>0,Pe=g.transmission>0,Be=mn&&!!g.anisotropyMap,T=I&&!!g.clearcoatMap,A=I&&!!g.clearcoatNormalMap,O=I&&!!g.clearcoatRoughnessMap,ee=gn&&!!g.diffuseRoughnessMap,$=ae&&!!g.iridescenceMap,se=ae&&!!g.iridescenceThicknessMap,oe=Bt&&!!g.sheenColorMap,Y=Bt&&!!g.sheenRoughnessMap,Z=!!g.specularMap,re=!!g.specularColorMap,Ae=!!g.specularIntensityMap,F=Pe&&!!g.transmissionMap,q=Pe&&!!g.thicknessMap,te=!!g.gradientMap,ie=!!g.alphaMap,ue=g.alphaTest>0,de=!!g.alphaHash,Le=!!g.extensions;let ne=si;g.toneMapped&&(Ce===null||Ce.isXRRenderTarget===!0)&&(ne=n.toneMapping);const ke=Ze?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,Re={shaderID:J,shaderType:g.type,shaderName:g.name,vertexShader:Xe,fragmentShader:K,defines:g.defines,customVertexShaderID:ge,customFragmentShaderID:xe,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:X,batching:Pt,batchingColor:Pt&&P._colorsTexture!==null,instancing:Ue,instancingColor:Ue&&P.instanceColor!==null,instancingMorph:Ue&&P.morphTexture!==null,outputColorSpace:Ce===null?n.outputColorSpace:Ce.isXRRenderTarget===!0?Ce.texture.colorSpace:Je.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Fe,matcap:ot,envMap:vt,envMapMode:vt&&U.mapping,envMapPMREM:Ze,envMapMaxLod:Ze?ke.length-1:null,envMapSize:Ze?ke[0].width:null,aoMap:Vt,lightMap:bt,bumpMap:fn,normalMap:Mt,displacementMap:yn,emissiveMap:Wt,normalMapObjectSpace:Mt&&g.normalMapType===Zf,normalMapTangentSpace:Mt&&g.normalMapType===rl,packedNormalMap:Mt&&g.normalMapType===rl&&p1(g.normalMap.format),metalnessMap:rn,roughnessMap:pn,anisotropy:mn,anisotropyMap:Be,clearcoat:I,clearcoatMap:T,clearcoatNormalMap:A,clearcoatRoughnessMap:O,diffuseRoughness:gn,diffuseRoughnessMap:ee,dispersion:St,retroreflection:At,iridescence:ae,iridescenceMap:$,iridescenceThicknessMap:se,sheen:Bt,sheenColorMap:oe,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:re,specularIntensityMap:Ae,transmission:Pe,transmissionMap:F,thicknessMap:q,gradientMap:te,opaque:g.transparent===!1&&g.blending===tr&&g.alphaToCoverage===!1,alphaMap:ie,alphaTest:ue,alphaHash:de,combine:g.combine,mapUv:Fe&&f(g.map.channel),aoMapUv:Vt&&f(g.aoMap.channel),lightMapUv:bt&&f(g.lightMap.channel),bumpMapUv:fn&&f(g.bumpMap.channel),normalMapUv:Mt&&f(g.normalMap.channel),displacementMapUv:yn&&f(g.displacementMap.channel),emissiveMapUv:Wt&&f(g.emissiveMap.channel),metalnessMapUv:rn&&f(g.metalnessMap.channel),roughnessMapUv:pn&&f(g.roughnessMap.channel),anisotropyMapUv:Be&&f(g.anisotropyMap.channel),clearcoatMapUv:T&&f(g.clearcoatMap.channel),clearcoatNormalMapUv:A&&f(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:O&&f(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&f(g.diffuseRoughnessMap.channel),iridescenceMapUv:$&&f(g.iridescenceMap.channel),iridescenceThicknessMapUv:se&&f(g.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&f(g.sheenColorMap.channel),sheenRoughnessMapUv:Y&&f(g.sheenRoughnessMap.channel),specularMapUv:Z&&f(g.specularMap.channel),specularColorMapUv:re&&f(g.specularColorMap.channel),specularIntensityMapUv:Ae&&f(g.specularIntensityMap.channel),transmissionMapUv:F&&f(g.transmissionMap.channel),thicknessMapUv:q&&f(g.thicknessMap.channel),alphaMapUv:ie&&f(g.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Mt||mn),vertexNormals:!!N.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!N.attributes.uv&&(Fe||ie),fog:!!L,useFog:g.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||N.attributes.normal===void 0&&Mt===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:_e,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:Se,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(fe=>fe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:ne,decodeVideoTexture:Fe&&g.map.isVideoTexture===!0&&Je.getTransfer(g.map.colorSpace)===ct,decodeVideoTextureEmissive:Wt&&g.emissiveMap.isVideoTexture===!0&&Je.getTransfer(g.emissiveMap.colorSpace)===ct,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===Qn,flipSided:g.side===nn,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Le&&g.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Le&&g.extensions.multiDraw===!0||Pt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Re.vertexUv1s=o.has(1),Re.vertexUv2s=o.has(2),Re.vertexUv3s=o.has(3),o.clear(),Re}function v(g){const S=[];if(g.shaderID?S.push(g.shaderID):(S.push(g.customVertexShaderID),S.push(g.customFragmentShaderID)),g.defines!==void 0)for(const C in g.defines)S.push(C),S.push(g.defines[C]);return g.isRawShaderMaterial===!1&&(p(S,g),_(S,g)),S.push(g.customProgramCacheKey),S.join()}function p(g,S){g.push(S.precision),g.push(S.outputColorSpace),g.push(S.envMapMode),g.push(S.envMapPMREM),g.push(S.envMapMaxLod),g.push(S.envMapSize),g.push(S.mapUv),g.push(S.alphaMapUv),g.push(S.lightMapUv),g.push(S.aoMapUv),g.push(S.bumpMapUv),g.push(S.normalMapUv),g.push(S.displacementMapUv),g.push(S.emissiveMapUv),g.push(S.metalnessMapUv),g.push(S.roughnessMapUv),g.push(S.anisotropyMapUv),g.push(S.clearcoatMapUv),g.push(S.clearcoatNormalMapUv),g.push(S.clearcoatRoughnessMapUv),g.push(S.diffuseRoughnessMapUv),g.push(S.iridescenceMapUv),g.push(S.iridescenceThicknessMapUv),g.push(S.sheenColorMapUv),g.push(S.sheenRoughnessMapUv),g.push(S.specularMapUv),g.push(S.specularColorMapUv),g.push(S.specularIntensityMapUv),g.push(S.transmissionMapUv),g.push(S.thicknessMapUv),g.push(S.combine),g.push(S.fogExp2),g.push(S.sizeAttenuation),g.push(S.morphTargetsCount),g.push(S.numSunLights),g.push(S.numDirLights),g.push(S.numPointLights),g.push(S.numSpotLights),g.push(S.numSpotLightMaps),g.push(S.numHemiLights),g.push(S.numRectAreaLights),g.push(S.numSunLightShadows),g.push(S.numDirLightShadows),g.push(S.numPointLightShadows),g.push(S.numSpotLightShadows),g.push(S.numSpotLightShadowsWithMaps),g.push(S.numLightProbeGrids),g.push(S.shadowMapType),g.push(S.toneMapping),g.push(S.numClippingPlanes),g.push(S.numClipIntersection),g.push(S.depthPacking)}function _(g,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),g.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),g.push(a.mask)}function M(g){const S=d[g.type];let C;if(S){const w=kn[S];C=Ch.clone(w.uniforms)}else C=g.uniforms;return C}function E(g,S){let C=u.get(S);return C!==void 0?++C.usedTimes:(C=new u1(n,S,g,s),l.push(C),u.set(S,C)),C}function y(g){if(--g.usedTimes===0){const S=l.indexOf(g);l[S]=l[l.length-1],l.pop(),u.delete(g.cacheKey),g.destroy()}}function R(g){c.remove(g)}function b(){c.dispose()}return{getParameters:m,getProgramCacheKey:v,getUniforms:M,acquireProgram:E,releaseProgram:y,releaseShaderCache:R,programs:l,dispose:b}}function g1(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let c=n.get(a);return c===void 0&&(c={},n.set(a,c)),c}function i(a){n.delete(a)}function s(a,c,o){n.get(a)[c]=o}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function _1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function xu(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function yu(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function c(d,f,m,v,p,_){let M=n[e];return M===void 0?(M={id:d.id,object:d,geometry:f,material:m,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:p,group:_},n[e]=M):(M.id=d.id,M.object=d,M.geometry=f,M.material=m,M.materialVariant=a(d),M.groupOrder=v,M.renderOrder=d.renderOrder,M.z=p,M.group=_),e++,M}function o(d,f,m,v,p,_,M){M.reversedDepth===!0&&(p=-p);const E=c(d,f,m,v,p,_);m.transmission>0?i.push(E):m.transparent===!0?s.push(E):t.push(E)}function l(d,f,m,v,p,_){const M=c(d,f,m,v,p,_);m.transmission>0?i.unshift(M):m.transparent===!0?s.unshift(M):t.unshift(M)}function u(d,f){t.length>1&&t.sort(d||_1),i.length>1&&i.sort(f||xu),s.length>1&&s.sort(f||xu)}function h(){for(let d=e,f=n.length;d<f;d++){const m=n[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:h,sort:u}}function v1(){let n=new WeakMap;function e(i,s){const r=n.get(i);let a;return r===void 0?(a=new yu,n.set(i,[a])):s>=r.length?(a=new yu,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function M1(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new z,color:new Oe};break;case"SpotLight":t={position:new z,direction:new z,color:new Oe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Oe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Oe,groundColor:new Oe};break;case"RectAreaLight":t={color:new Oe,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function S1(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let A1=0;function x1(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function y1(n){const e=new M1,t=S1(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new z,r=new ut,a=new ut;function c(l){let u=0,h=0,d=0,f=0,m=0,v=0,p=0,_=0,M=0,E=0,y=0,R=0,b=0,g=0,S=0,C=0;l.sort(x1);for(let P=0,B=l.length;P<B;P++){const L=l[P],N=L.color,k=L.intensity,Q=L.distance;let U=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===qi?U=L.shadow.map.texture:U=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)u+=N.r*k,h+=N.g*k,d+=N.b*k;else if(L.isSunLight){const J=e.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const X=L.shadow,j=t.get(L);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),i.sunShadow[m]=j,i.sunShadowMap[m]=U;const me=X.getViewportCount();for(let Se=0;Se<me;Se++)i.sunShadowMatrix[v+Se]=X.getMatrix(Se),i.sunShadowCascade[v+Se]=X._cascadeData[Se];v+=me,m++}i.sun[f]=J,f++}else if(L.isDirectionalLight){const J=e.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const X=L.shadow,j=t.get(L);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.directionalShadow[p]=j,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=L.shadow.matrix,R++}i.directional[p]=J,p++}else if(L.isSpotLight){const J=e.get(L);J.position.setFromMatrixPosition(L.matrixWorld),J.color.copy(N).multiplyScalar(k),J.distance=Q,J.coneCos=Math.cos(L.angle),J.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),J.decay=L.decay,i.spot[M]=J;const X=L.shadow;if(L.map&&(i.spotLightMap[S]=L.map,S++,X.updateMatrices(L),L.castShadow&&C++),i.spotLightMatrix[M]=X.matrix,L.castShadow){const j=t.get(L);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,i.spotShadow[M]=j,i.spotShadowMap[M]=U,g++}M++}else if(L.isRectAreaLight){const J=e.get(L);J.color.copy(N).multiplyScalar(k),J.halfWidth.set(L.width*.5,0,0),J.halfHeight.set(0,L.height*.5,0),i.rectArea[E]=J,E++}else if(L.isPointLight){const J=e.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),J.distance=L.distance,J.decay=L.decay,L.castShadow){const X=L.shadow,j=t.get(L);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,j.shadowCameraNear=X.camera.near,j.shadowCameraFar=X.camera.far,i.pointShadow[_]=j,i.pointShadowMap[_]=U,i.pointShadowMatrix[_]=L.shadow.matrix,b++}i.point[_]=J,_++}else if(L.isHemisphereLight){const J=e.get(L);J.skyColor.copy(L.color).multiplyScalar(k),J.groundColor.copy(L.groundColor).multiplyScalar(k),i.hemi[y]=J,y++}}E>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=pe.LTC_FLOAT_1,i.rectAreaLTC2=pe.LTC_FLOAT_2):(i.rectAreaLTC1=pe.LTC_HALF_1,i.rectAreaLTC2=pe.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;const w=i.hash;(w.sunLength!==f||w.directionalLength!==p||w.pointLength!==_||w.spotLength!==M||w.rectAreaLength!==E||w.hemiLength!==y||w.numSunShadows!==m||w.numDirectionalShadows!==R||w.numPointShadows!==b||w.numSpotShadows!==g||w.numSpotMaps!==S)&&(i.sun.length=f,i.directional.length=p,i.spot.length=M,i.rectArea.length=E,i.point.length=_,i.hemi.length=y,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=R,i.directionalShadowMap.length=R,i.directionalShadowMatrix.length=R,i.pointShadow.length=b,i.pointShadowMap.length=b,i.pointShadowMatrix.length=b,i.spotShadow.length=g,i.spotShadowMap.length=g,i.spotLightMatrix.length=g+S-C,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=C,w.sunLength=f,w.directionalLength=p,w.pointLength=_,w.spotLength=M,w.rectAreaLength=E,w.hemiLength=y,w.numSunShadows=m,w.numDirectionalShadows=R,w.numPointShadows=b,w.numSpotShadows=g,w.numSpotMaps=S,i.version=A1++)}function o(l,u){let h=0,d=0,f=0,m=0,v=0,p=0;const _=u.matrixWorldInverse;for(let M=0,E=l.length;M<E;M++){const y=l[M];if(y.isSunLight){const R=i.sun[h];R.direction.setFromMatrixPosition(y.matrixWorld),R.direction.transformDirection(_),h++}else if(y.isDirectionalLight){const R=i.directional[d];R.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(_),d++}else if(y.isSpotLight){const R=i.spot[m];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(_),R.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(_),m++}else if(y.isRectAreaLight){const R=i.rectArea[v];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(_),a.identity(),r.copy(y.matrixWorld),r.premultiply(_),a.extractRotation(r),R.halfWidth.set(y.width*.5,0,0),R.halfHeight.set(0,y.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),v++}else if(y.isPointLight){const R=i.point[f];R.position.setFromMatrixPosition(y.matrixWorld),R.position.applyMatrix4(_),f++}else if(y.isHemisphereLight){const R=i.hemi[p];R.direction.setFromMatrixPosition(y.matrixWorld),R.direction.transformDirection(_),p++}}}return{setup:c,setupView:o,state:i}}function Eu(n){const e=new y1(n),t=[],i=[],s=[];function r(h){u.camera=h,t.length=0,i.length=0,s.length=0}function a(h){h.isLightProbeGrid?s.push(h):t.push(h)}function c(h){i.push(h)}function o(){e.setup(t),s.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function l(h){e.setupView(t,h)}const u={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:o,setupLightsView:l,pushLight:a,pushShadow:c}}function E1(n){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let c;return a===void 0?(c=new Eu(n),e.set(s,[c])):r>=a.length?(c=new Eu(n),a.push(c)):c=a[r],c}function i(){e=new WeakMap}return{get:t,dispose:i}}const b1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,R1=`uniform sampler2D shadow_pass;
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
}`,T1=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],w1=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],bu=new ut,Vs=new z,ho=new z;function C1(n,e,t){let i=new cr;const s=new We,r=new We,a=new _t,c=new Gp,o=new kp,l={},u=t.maxTextureSize,h={[Wi]:nn,[nn]:Wi,[Qn]:Qn},d=new Ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new We},radius:{value:4}},vertexShader:b1,fragmentShader:R1}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const m=new xn;m.setAttribute("position",new Ri(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new jt(m,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qr;let _=this.type;this.render=function(b,g,S){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;this.type===bf&&(Ne("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Qr);const C=n.getRenderTarget(),w=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),B=n.state;B.setBlending(_s),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const L=_!==this.type;L&&g.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(k=>k.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,k=b.length;N<k;N++){const Q=b[N],U=Q.shadow;if(U===void 0){Ne("WebGLShadowMap:",Q,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);const J=U.getFrameExtents();s.multiply(J),r.copy(U.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/J.x),s.x=r.x*J.x,U.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/J.y),s.y=r.y*J.y,U.mapSize.y=r.y));const X=n.state.buffers.depth.getReversed();if(U.camera._reversedDepth=X,U.map===null||L===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===Zs){if(Q.isPointLight){Ne("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new Hn(s.x,s.y,{format:qi,type:Wn,minFilter:tn,magFilter:tn,generateMipmaps:!1}),U.map.texture.name=Q.name+".shadowMap",U.map.depthTexture=new ys(s.x,s.y,Mn),U.map.depthTexture.name=Q.name+".shadowMapDepth",U.map.depthTexture.format=oi,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Tt,U.map.depthTexture.magFilter=Tt}else Q.isPointLight?(U.map=new Ul(s.x),U.map.depthTexture=new Rh(s.x,Vn)):(U.map=new Hn(s.x,s.y),U.map.depthTexture=new ys(s.x,s.y,Vn)),U.map.depthTexture.name=Q.name+".shadowMap",U.map.depthTexture.format=oi,this.type===Qr?(U.map.depthTexture.compareFunction=X?mh:ph,U.map.depthTexture.minFilter=tn,U.map.depthTexture.magFilter=tn):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Tt,U.map.depthTexture.magFilter=Tt);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==s.x||U.map.height!==s.y)&&U.map.setSize(s.x,s.y);const j=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();Q.isPointLight!==!0&&U.updateMatrices(Q,S);const me=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:S.layers;for(let Se=0;Se<j;Se++){const Xe=U.getCamera(Se);if(Q.isPointLight){const K=U.camera,ge=U.matrix,xe=Q.distance||K.far;xe!==K.far&&(K.far=xe,K.updateProjectionMatrix()),Vs.setFromMatrixPosition(Q.matrixWorld),K.position.copy(Vs),ho.copy(K.position),ho.add(T1[Se]),K.up.copy(w1[Se]),K.lookAt(ho),K.updateMatrixWorld(),ge.makeTranslation(-Vs.x,-Vs.y,-Vs.z),bu.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),U._frustum.setFromProjectionMatrix(bu,K.coordinateSystem,K.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)n.setRenderTarget(U.map,Se),n.clear();else{Se===0&&(n.setRenderTarget(U.map),n.clear());const K=U.getViewport(Se);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),B.viewport(a)}i=U.getFrustum(Se),y(g,S,Xe,Q,me,this.type)}U.isPointLightShadow!==!0&&this.type===Zs&&M(U,S),U.needsUpdate=!1}_=this.type,p.needsUpdate=!1,n.setRenderTarget(C,w,P)};function M(b,g){const S=e.update(v);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new Hn(s.x,s.y,{format:qi,type:Wn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(g,null,S,d,v,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(g,null,S,f,v,null)}function E(b,g,S,C){let w=null;const P=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(P!==void 0)w=P;else if(w=S.isPointLight===!0?o:c,n.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){const B=w.uuid,L=g.uuid;let N=l[B];N===void 0&&(N={},l[B]=N);let k=N[L];k===void 0&&(k=w.clone(),N[L]=k,g.addEventListener("dispose",R)),w=k}if(w.visible=g.visible,w.wireframe=g.wireframe,C===Zs?w.side=g.shadowSide!==null?g.shadowSide:g.side:w.side=g.shadowSide!==null?g.shadowSide:h[g.side],w.alphaMap=g.alphaMap,w.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,w.map=g.map,w.clipShadows=g.clipShadows,w.clippingPlanes=g.clippingPlanes,w.clipIntersection=g.clipIntersection,w.displacementMap=g.displacementMap,w.displacementScale=g.displacementScale,w.displacementBias=g.displacementBias,w.wireframeLinewidth=g.wireframeLinewidth,w.linewidth=g.linewidth,S.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const B=n.properties.get(w);B.light=S}return w}function y(b,g,S,C,w,P){if(b.visible===!1)return;if(b.layers.test(w)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&P===Zs)&&(!b.frustumCulled||b.intersectsFrustum(i))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);const N=e.update(b),k=b.material;if(Array.isArray(k)){const Q=N.groups;for(let U=0,J=Q.length;U<J;U++){const X=Q[U],j=k[X.materialIndex];if(j&&j.visible){const me=E(b,j,C,P);b.onBeforeShadow(n,b,g,S,N,me,X),n.renderBufferDirect(S,null,N,me,b,X),b.onAfterShadow(n,b,g,S,N,me,X)}}}else if(k.visible){const Q=E(b,k,C,P);b.onBeforeShadow(n,b,g,S,N,Q,null),n.renderBufferDirect(S,null,N,Q,b,null),b.onAfterShadow(n,b,g,S,N,Q,null)}}const L=b.children;for(let N=0,k=L.length;N<k;N++)y(L[N],g,S,C,w,P)}function R(b){b.target.removeEventListener("dispose",R);for(const S in l){const C=l[S],w=b.target.uuid;w in C&&(C[w].dispose(),delete C[w])}}}function F1(n,e){function t(){let F=!1;const q=new _t;let te=null;const ie=new _t(0,0,0,0);return{setMask:function(ue){te!==ue&&!F&&(n.colorMask(ue,ue,ue,ue),te=ue)},setLocked:function(ue){F=ue},setClear:function(ue,de,Le,ne,ke){ke===!0&&(ue*=ne,de*=ne,Le*=ne),q.set(ue,de,Le,ne),ie.equals(q)===!1&&(n.clearColor(ue,de,Le,ne),ie.copy(q))},reset:function(){F=!1,te=null,ie.set(-1,0,0,0)}}}function i(){let F=!1,q=!1,te=null,ie=null,ue=null;return{setReversed:function(de){if(q!==de){const Le=e.get("EXT_clip_control");de?Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.ZERO_TO_ONE_EXT):Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.NEGATIVE_ONE_TO_ONE_EXT),q=de;const ne=ue;ue=null,this.setClear(ne)}},getReversed:function(){return q},setTest:function(de){de?_e(n.DEPTH_TEST):Ue(n.DEPTH_TEST)},setMask:function(de){te!==de&&!F&&(n.depthMask(de),te=de)},setFunc:function(de){if(q&&(de=rp[de]),ie!==de){switch(de){case So:n.depthFunc(n.NEVER);break;case Ao:n.depthFunc(n.ALWAYS);break;case xo:n.depthFunc(n.LESS);break;case ar:n.depthFunc(n.LEQUAL);break;case yo:n.depthFunc(n.EQUAL);break;case Eo:n.depthFunc(n.GEQUAL);break;case bo:n.depthFunc(n.GREATER);break;case Ro:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ie=de}},setLocked:function(de){F=de},setClear:function(de){ue!==de&&(ue=de,q&&(de=1-de),n.clearDepth(de))},reset:function(){F=!1,te=null,ie=null,ue=null,q=!1}}}function s(){let F=!1,q=null,te=null,ie=null,ue=null,de=null,Le=null,ne=null,ke=null;return{setTest:function(Re){F||(Re?_e(n.STENCIL_TEST):Ue(n.STENCIL_TEST))},setMask:function(Re){q!==Re&&!F&&(n.stencilMask(Re),q=Re)},setFunc:function(Re,fe,He){(te!==Re||ie!==fe||ue!==He)&&(n.stencilFunc(Re,fe,He),te=Re,ie=fe,ue=He)},setOp:function(Re,fe,He){(de!==Re||Le!==fe||ne!==He)&&(n.stencilOp(Re,fe,He),de=Re,Le=fe,ne=He)},setLocked:function(Re){F=Re},setClear:function(Re){ke!==Re&&(n.clearStencil(Re),ke=Re)},reset:function(){F=!1,q=null,te=null,ie=null,ue=null,de=null,Le=null,ne=null,ke=null}}}const r=new t,a=new i,c=new s;let o={};const l=new WeakMap;let u={},h={},d={},f=new WeakMap,m=[],v=null,p=!1,_=null,M=null,E=null,y=null,R=null,b=null,g=null,S=new Oe(0,0,0),C=0,w=!1,P=null,B=null,L=null,N=null,k=null;const Q=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let U=!1,J=0;const X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),U=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),U=J>=2);let j=null,me={};const Se=n.getParameter(n.SCISSOR_BOX),Xe=n.getParameter(n.VIEWPORT),K=new _t().fromArray(Se),ge=new _t().fromArray(Xe);function xe(F,q,te,ie){const ue=new Uint8Array(4),de=n.createTexture();n.bindTexture(F,de),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Le=0;Le<te;Le++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(q,0,n.RGBA,1,1,ie,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(q+Le,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return de}const Ce={};Ce[n.TEXTURE_2D]=xe(n.TEXTURE_2D,n.TEXTURE_2D,1),Ce[n.TEXTURE_CUBE_MAP]=xe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ce[n.TEXTURE_2D_ARRAY]=xe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ce[n.TEXTURE_3D]=xe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),c.setClear(0),_e(n.DEPTH_TEST),a.setFunc(ar),Mt(!1),yn(xc),_e(n.CULL_FACE),bt(_s);function _e(F){u[F]!==!0&&(n.enable(F),u[F]=!0)}function Ue(F){u[F]!==!1&&(n.disable(F),u[F]=!1)}function Pt(F,q){return F===n.FRAMEBUFFER?d[n.DRAW_FRAMEBUFFER]===q&&d[n.READ_FRAMEBUFFER]===q?!1:(n.bindFramebuffer(n.FRAMEBUFFER,q),d[n.DRAW_FRAMEBUFFER]=q,d[n.READ_FRAMEBUFFER]=q,!0):d[F]===q?!1:(n.bindFramebuffer(F,q),d[F]=q,!0)}function Fe(F){return F===n.FRAMEBUFFER&&(F=n.DRAW_FRAMEBUFFER),d[F]||null}function ot(F,q){let te=m,ie=!1;if(F){te=f.get(q),te===void 0&&(te=[],f.set(q,te));const ue=F.textures;if(te.length!==ue.length||te[0]!==n.COLOR_ATTACHMENT0){for(let de=0,Le=ue.length;de<Le;de++)te[de]=n.COLOR_ATTACHMENT0+de;te.length=ue.length,ie=!0}}else te[0]!==n.BACK&&(te[0]=n.BACK,ie=!0);ie&&n.drawBuffers(te)}function vt(F){return v!==F?(n.useProgram(F),v=F,!0):!1}const Ze={[hs]:n.FUNC_ADD,[Tf]:n.FUNC_SUBTRACT,[wf]:n.FUNC_REVERSE_SUBTRACT};Ze[Cf]=n.MIN,Ze[Ff]=n.MAX;const Vt={[Pf]:n.ZERO,[Lf]:n.ONE,[Df]:n.SRC_COLOR,[$u]:n.SRC_ALPHA,[Gf]:n.SRC_ALPHA_SATURATE,[Uf]:n.DST_COLOR,[If]:n.DST_ALPHA,[Bf]:n.ONE_MINUS_SRC_COLOR,[Ju]:n.ONE_MINUS_SRC_ALPHA,[Of]:n.ONE_MINUS_DST_COLOR,[Nf]:n.ONE_MINUS_DST_ALPHA,[kf]:n.CONSTANT_COLOR,[zf]:n.ONE_MINUS_CONSTANT_COLOR,[Hf]:n.CONSTANT_ALPHA,[Vf]:n.ONE_MINUS_CONSTANT_ALPHA};function bt(F,q,te,ie,ue,de,Le,ne,ke,Re){if(F===_s){p===!0&&(Ue(n.BLEND),p=!1);return}if(p===!1&&(_e(n.BLEND),p=!0),F!==Rf){if(F!==_||Re!==w){if((M!==hs||R!==hs)&&(n.blendEquation(n.FUNC_ADD),M=hs,R=hs),Re)switch(F){case tr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case yc:n.blendFunc(n.ONE,n.ONE);break;case Ec:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case bc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:rt("WebGLState: Invalid blending: ",F);break}else switch(F){case tr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case yc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ec:rt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case bc:rt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:rt("WebGLState: Invalid blending: ",F);break}E=null,y=null,b=null,g=null,S.set(0,0,0),C=0,_=F,w=Re}return}ue=ue||q,de=de||te,Le=Le||ie,(q!==M||ue!==R)&&(n.blendEquationSeparate(Ze[q],Ze[ue]),M=q,R=ue),(te!==E||ie!==y||de!==b||Le!==g)&&(n.blendFuncSeparate(Vt[te],Vt[ie],Vt[de],Vt[Le]),E=te,y=ie,b=de,g=Le),(ne.equals(S)===!1||ke!==C)&&(n.blendColor(ne.r,ne.g,ne.b,ke),S.copy(ne),C=ke),_=F,w=!1}function fn(F,q){F.side===Qn?Ue(n.CULL_FACE):_e(n.CULL_FACE);let te=F.side===nn;q&&(te=!te),Mt(te),F.blending===tr&&F.transparent===!1?bt(_s):bt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const ie=F.stencilWrite;c.setTest(ie),ie&&(c.setMask(F.stencilWriteMask),c.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),c.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),rn(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?_e(n.SAMPLE_ALPHA_TO_COVERAGE):Ue(n.SAMPLE_ALPHA_TO_COVERAGE)}function Mt(F){P!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),P=F)}function yn(F){F!==yf?(_e(n.CULL_FACE),F!==B&&(F===xc?n.cullFace(n.BACK):F===Ef?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ue(n.CULL_FACE),B=F}function Wt(F){F!==L&&(U&&n.lineWidth(F),L=F)}function rn(F,q,te){F?(_e(n.POLYGON_OFFSET_FILL),(N!==q||k!==te)&&(N=q,k=te,a.getReversed()&&(q=-q,te=-te),n.polygonOffset(q,te))):Ue(n.POLYGON_OFFSET_FILL)}function pn(F){F?_e(n.SCISSOR_TEST):Ue(n.SCISSOR_TEST)}function mn(F){F===void 0&&(F=n.TEXTURE0+Q-1),j!==F&&(n.activeTexture(F),j=F)}function I(F,q,te){te===void 0&&(j===null?te=n.TEXTURE0+Q-1:te=j);let ie=me[te];ie===void 0&&(ie={type:void 0,texture:void 0},me[te]=ie),(ie.type!==F||ie.texture!==q)&&(j!==te&&(n.activeTexture(te),j=te),n.bindTexture(F,q||Ce[F]),ie.type=F,ie.texture=q)}function gn(){const F=me[j];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function St(){try{n.compressedTexImage2D(...arguments)}catch(F){rt("WebGLState:",F)}}function At(){try{n.compressedTexImage3D(...arguments)}catch(F){rt("WebGLState:",F)}}function ae(){try{n.texSubImage2D(...arguments)}catch(F){rt("WebGLState:",F)}}function Bt(){try{n.texSubImage3D(...arguments)}catch(F){rt("WebGLState:",F)}}function Pe(){try{n.compressedTexSubImage2D(...arguments)}catch(F){rt("WebGLState:",F)}}function Be(){try{n.compressedTexSubImage3D(...arguments)}catch(F){rt("WebGLState:",F)}}function T(){try{n.texStorage2D(...arguments)}catch(F){rt("WebGLState:",F)}}function A(){try{n.texStorage3D(...arguments)}catch(F){rt("WebGLState:",F)}}function O(){try{n.texImage2D(...arguments)}catch(F){rt("WebGLState:",F)}}function ee(){try{n.texImage3D(...arguments)}catch(F){rt("WebGLState:",F)}}function $(F){return h[F]!==void 0?h[F]:n.getParameter(F)}function se(F,q){h[F]!==q&&(n.pixelStorei(F,q),h[F]=q)}function oe(F){K.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),K.copy(F))}function Y(F){ge.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),ge.copy(F))}function Z(F,q){let te=l.get(q);te===void 0&&(te=new WeakMap,l.set(q,te));let ie=te.get(F);ie===void 0&&(ie=n.getUniformBlockIndex(q,F.name),n.uniformBlockBinding(q,ie,ie),te.set(F,ie))}function re(F,q,te){const ue=l.get(q).get(F);o[ue]!==te&&(n.bindBufferBase(n.UNIFORM_BUFFER,ue,te),o[ue]=te)}function Ae(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},h={},j=null,me={},d={},o={},f=new WeakMap,m=[],v=null,p=!1,_=null,M=null,E=null,y=null,R=null,b=null,g=null,S=new Oe(0,0,0),C=0,w=!1,P=null,B=null,L=null,N=null,k=null,K.set(0,0,n.canvas.width,n.canvas.height),ge.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),c.reset()}return{buffers:{color:r,depth:a,stencil:c},enable:_e,disable:Ue,bindFramebuffer:Pt,getBoundFramebuffer:Fe,drawBuffers:ot,useProgram:vt,setBlending:bt,setMaterial:fn,setFlipSided:Mt,setCullFace:yn,setLineWidth:Wt,setPolygonOffset:rn,setScissorTest:pn,activeTexture:mn,bindTexture:I,unbindTexture:gn,compressedTexImage2D:St,compressedTexImage3D:At,texImage2D:O,texImage3D:ee,pixelStorei:se,getParameter:$,updateUBOMapping:Z,uniformBlockBinding:re,texStorage2D:T,texStorage3D:A,texSubImage2D:ae,texSubImage3D:Bt,compressedTexSubImage2D:Pe,compressedTexSubImage3D:Be,scissor:oe,viewport:Y,reset:Ae}}function P1(n,e,t,i,s,r,a){const c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new We,u=new WeakMap,h=new Set;let d;const f=new WeakMap,m=new Set,v=new FinalizationRegistry(T=>m.delete(T));let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(T,A){return p?new OffscreenCanvas(T,A):ha("canvas")}function M(T,A,O){let ee=1;const $=Be(T);if(($.width>O||$.height>O)&&(ee=O/Math.max($.width,$.height)),ee<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const se=Math.floor(ee*$.width),oe=Math.floor(ee*$.height);d===void 0&&(d=_(se,oe));const Y=A?_(se,oe):d;return Y.width=se,Y.height=oe,Y.getContext("2d").drawImage(T,0,0,se,oe),Ne("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+se+"x"+oe+")."),Y}else return"data"in T&&Ne("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),T;return T}function E(T){return T.type===Mn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:T.generateMipmaps}function y(T){n.generateMipmap(T)}function R(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(T,A,O,ee,$,se=!1){if(T!==null){if(n[T]!==void 0)return n[T];Ne("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let oe;ee&&(oe=e.get("EXT_texture_norm16"),oe||Ne("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=A;if(A===n.RED&&(O===n.FLOAT&&(Y=n.R32F),O===n.HALF_FLOAT&&(Y=n.R16F),O===n.UNSIGNED_BYTE&&(Y=n.R8),O===n.UNSIGNED_SHORT&&oe&&(Y=oe.R16_EXT),O===n.SHORT&&oe&&(Y=oe.R16_SNORM_EXT)),A===n.RED_INTEGER&&(O===n.UNSIGNED_BYTE&&(Y=n.R8UI),O===n.UNSIGNED_SHORT&&(Y=n.R16UI),O===n.UNSIGNED_INT&&(Y=n.R32UI),O===n.BYTE&&(Y=n.R8I),O===n.SHORT&&(Y=n.R16I),O===n.INT&&(Y=n.R32I)),A===n.RG&&(O===n.FLOAT&&(Y=n.RG32F),O===n.HALF_FLOAT&&(Y=n.RG16F),O===n.UNSIGNED_BYTE&&(Y=n.RG8),O===n.UNSIGNED_SHORT&&oe&&(Y=oe.RG16_EXT),O===n.SHORT&&oe&&(Y=oe.RG16_SNORM_EXT)),A===n.RG_INTEGER&&(O===n.UNSIGNED_BYTE&&(Y=n.RG8UI),O===n.UNSIGNED_SHORT&&(Y=n.RG16UI),O===n.UNSIGNED_INT&&(Y=n.RG32UI),O===n.BYTE&&(Y=n.RG8I),O===n.SHORT&&(Y=n.RG16I),O===n.INT&&(Y=n.RG32I)),A===n.RGB_INTEGER&&(O===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),O===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),O===n.UNSIGNED_INT&&(Y=n.RGB32UI),O===n.BYTE&&(Y=n.RGB8I),O===n.SHORT&&(Y=n.RGB16I),O===n.INT&&(Y=n.RGB32I)),A===n.RGBA_INTEGER&&(O===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),O===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),O===n.UNSIGNED_INT&&(Y=n.RGBA32UI),O===n.BYTE&&(Y=n.RGBA8I),O===n.SHORT&&(Y=n.RGBA16I),O===n.INT&&(Y=n.RGBA32I)),A===n.RGB&&(O===n.UNSIGNED_SHORT&&oe&&(Y=oe.RGB16_EXT),O===n.SHORT&&oe&&(Y=oe.RGB16_SNORM_EXT),O===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),O===n.UNSIGNED_INT_10F_11F_11F_REV&&(Y=n.R11F_G11F_B10F)),A===n.RGBA){const Z=se?ua:Je.getTransfer($);O===n.FLOAT&&(Y=n.RGBA32F),O===n.HALF_FLOAT&&(Y=n.RGBA16F),O===n.UNSIGNED_BYTE&&(Y=Z===ct?n.SRGB8_ALPHA8:n.RGBA8),O===n.UNSIGNED_SHORT&&oe&&(Y=oe.RGBA16_EXT),O===n.SHORT&&oe&&(Y=oe.RGBA16_SNORM_EXT),O===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),O===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function g(T,A){let O;return T?A===null||A===Vn||A===xs?O=n.DEPTH24_STENCIL8:A===Mn?O=n.DEPTH32F_STENCIL8:A===or&&(O=n.DEPTH24_STENCIL8,Ne("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Vn||A===xs?O=n.DEPTH_COMPONENT24:A===Mn?O=n.DEPTH_COMPONENT32F:A===or&&(O=n.DEPTH_COMPONENT16),O}function S(T,A){return E(T)===!0||T.isFramebufferTexture&&T.minFilter!==Tt&&T.minFilter!==tn?Math.log2(Math.max(A.width,A.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?A.mipmaps.length:1}function C(T){const A=new WeakRef(T);i.get(T).__ref=A,m.add(A),v.register(T,A,A)}function w(T){const A=i.get(T).__ref;A!==void 0&&(m.delete(A),v.unregister(A))}function P(T){L(T.target)}function B(T){N(T.target)}function L(T){T.removeEventListener("dispose",P),w(T),Q(T),T.isVideoTexture&&u.delete(T),T.isHTMLTexture&&h.delete(T)}function N(T){T.removeEventListener("dispose",B),w(T),J(T)}function k(){for(const T of m){const A=T.deref();A!==void 0&&(A.isRenderTarget===!0?N(A):L(A))}m.clear(),h.clear()}function Q(T){const A=i.get(T);if(A.__webglInit===void 0)return;const O=T.source,ee=f.get(O);if(ee){const $=ee[A.__cacheKey];$.usedTimes--,$.usedTimes===0&&U(T),Object.keys(ee).length===0&&f.delete(O)}i.remove(T)}function U(T){const A=i.get(T);n.deleteTexture(A.__webglTexture);const O=T.source,ee=f.get(O);delete ee[A.__cacheKey],a.memory.textures--}function J(T){const A=i.get(T);A.__depthDisposeCallback&&A.__depthDisposeCallback();const O=T.depthTexture;if(O&&O.renderTarget===T&&L(O),T.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(A.__webglFramebuffer[$]))for(let se=0;se<A.__webglFramebuffer[$].length;se++)n.deleteFramebuffer(A.__webglFramebuffer[$][se]);else n.deleteFramebuffer(A.__webglFramebuffer[$]);A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer[$])}else{if(Array.isArray(A.__webglFramebuffer))for(let $=0;$<A.__webglFramebuffer.length;$++)n.deleteFramebuffer(A.__webglFramebuffer[$]);else n.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&n.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let $=0;$<A.__webglColorRenderbuffer.length;$++)A.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(A.__webglColorRenderbuffer[$]);A.__webglDepthRenderbuffer&&n.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const ee=T.textures;for(let $=0,se=ee.length;$<se;$++){const oe=i.get(ee[$]);oe.__webglTexture&&(n.deleteTexture(oe.__webglTexture),a.memory.textures--),i.remove(ee[$])}i.remove(T)}let X=0;function j(){X=0}function me(){return X}function Se(T){X=T}function Xe(){const T=X;return T>=s.maxTextures&&Ne("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,T}function K(T){const A=[];return A.push(T.wrapS),A.push(T.wrapT),A.push(T.wrapR||0),A.push(T.magFilter),A.push(T.minFilter),A.push(T.anisotropy),A.push(T.internalFormat),A.push(T.format),A.push(T.type),A.push(T.generateMipmaps),A.push(T.mipmapsAutoUpdate),A.push(T.premultiplyAlpha),A.push(T.flipY),A.push(T.unpackAlignment),A.push(T.colorSpace),A.join()}function ge(T,A){const O=i.get(T);if(T.isVideoTexture&&Bt(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&O.__version!==T.version){const ee=T.image;if(ee===null)Ne("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Ne("WebGLRenderer: Texture marked for update but image is incomplete");else{bt(O,T,A);return}}else T.isExternalTexture&&(O.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,O.__webglTexture,n.TEXTURE0+A)}function xe(T,A){const O=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){bt(O,T,A);return}else T.isExternalTexture&&(O.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,O.__webglTexture,n.TEXTURE0+A)}function Ce(T,A){const O=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){bt(O,T,A);return}t.bindTexture(n.TEXTURE_3D,O.__webglTexture,n.TEXTURE0+A)}function _e(T,A){const O=i.get(T);if(T.version>0&&O.__version!==T.version){fn(O,T,A);return}t.bindTexture(n.TEXTURE_CUBE_MAP,O.__webglTexture,n.TEXTURE0+A)}const Ue={[To]:n.REPEAT,[ei]:n.CLAMP_TO_EDGE,[wo]:n.MIRRORED_REPEAT},Pt={[Tt]:n.NEAREST,[Ua]:n.NEAREST_MIPMAP_NEAREST,[Rc]:n.NEAREST_MIPMAP_LINEAR,[tn]:n.LINEAR,[qf]:n.LINEAR_MIPMAP_NEAREST,[As]:n.LINEAR_MIPMAP_LINEAR},Fe={[Qf]:n.NEVER,[gh]:n.ALWAYS,[$f]:n.LESS,[ph]:n.LEQUAL,[Jf]:n.EQUAL,[mh]:n.GEQUAL,[jf]:n.GREATER,[ep]:n.NOTEQUAL};function ot(T,A){let O=A.magFilter,ee=A.minFilter;if(A.type===Mn&&A.format!==oi&&A.format!==$n&&e.has("OES_texture_float_linear")===!1&&((O!==Tt||ee!==Tt&&ee!==Ua)&&ti("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),O=Tt,ee=ee!==Tt&&ee!==tn&&A.mipmaps.length>0?Ua:Tt),n.texParameteri(T,n.TEXTURE_WRAP_S,Ue[A.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,Ue[A.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,Ue[A.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,Pt[O]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,Pt[ee]),A.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,Fe[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Tt||A.minFilter!==Rc&&A.minFilter!==As||A.type===Mn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||i.get(A).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),i.get(A).__currentAnisotropy=A.anisotropy}}}function vt(T,A){let O=!1;T.__webglInit===void 0&&(T.__webglInit=!0,A.addEventListener("dispose",P),C(A));const ee=A.source;let $=f.get(ee);$===void 0&&($={},f.set(ee,$));const se=K(A);if(se!==T.__cacheKey){$[se]===void 0&&($[se]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,O=!0),$[se].usedTimes++;const oe=$[T.__cacheKey];oe!==void 0&&($[T.__cacheKey].usedTimes--,oe.usedTimes===0&&U(A)),T.__cacheKey=se,T.__webglTexture=$[se].texture}return O}function Ze(T,A,O){return Math.floor(Math.floor(T/O)/A)}function Vt(T,A,O,ee){const se=T.updateRanges;if(se.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,A.width,A.height,O,ee,A.data);else{se.sort((Ae,F)=>Ae.start-F.start);let oe=0;for(let Ae=1;Ae<se.length;Ae++){const F=se[oe],q=se[Ae],te=F.start+F.count,ie=Ze(q.start,A.width,4),ue=Ze(F.start,A.width,4);q.start<=te+1&&ie===ue&&Ze(q.start+q.count-1,A.width,4)===ie?F.count=Math.max(F.count,q.start+q.count-F.start):(++oe,se[oe]=q)}se.length=oe+1;const Y=t.getParameter(n.UNPACK_ROW_LENGTH),Z=t.getParameter(n.UNPACK_SKIP_PIXELS),re=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,A.width);for(let Ae=0,F=se.length;Ae<F;Ae++){const q=se[Ae],te=Math.floor(q.start/4),ie=Math.ceil(q.count/4),ue=te%A.width,de=Math.floor(te/A.width),Le=ie,ne=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(n.UNPACK_SKIP_ROWS,de),t.texSubImage2D(n.TEXTURE_2D,0,ue,de,Le,ne,O,ee,A.data)}T.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Y),t.pixelStorei(n.UNPACK_SKIP_PIXELS,Z),t.pixelStorei(n.UNPACK_SKIP_ROWS,re)}}function bt(T,A,O){let ee=n.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(ee=n.TEXTURE_2D_ARRAY),A.isData3DTexture&&(ee=n.TEXTURE_3D);const $=vt(T,A),se=A.source;t.bindTexture(ee,T.__webglTexture,n.TEXTURE0+O);const oe=i.get(se);if(se.version!==oe.__version||$===!0){if(t.activeTexture(n.TEXTURE0+O),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const ne=Je.getPrimaries(Je.workingColorSpace),ke=A.colorSpace===Si?null:Je.getPrimaries(A.colorSpace),Re=A.colorSpace===Si||ne===ke?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re)}t.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment);let Z=M(A.image,!1,s.maxTextureSize);Z=Pe(A,Z);const re=r.convert(A.format,A.colorSpace),Ae=r.convert(A.type);let F=b(A.internalFormat,re,Ae,A.normalized,A.colorSpace,A.isVideoTexture);ot(ee,A);let q;const te=A.mipmaps,ie=A.isVideoTexture!==!0,ue=oe.__version===void 0||$===!0,de=se.dataReady,Le=S(A,Z);if(A.isDepthTexture)F=g(A.format===$n,A.type),ue&&(ie?t.texStorage2D(n.TEXTURE_2D,1,F,Z.width,Z.height):t.texImage2D(n.TEXTURE_2D,0,F,Z.width,Z.height,0,re,Ae,null));else if(A.isDataTexture)if(te.length>0){ie&&ue&&t.texStorage2D(n.TEXTURE_2D,Le,F,te[0].width,te[0].height);for(let ne=0,ke=te.length;ne<ke;ne++)q=te[ne],ie?de&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,re,Ae,q.data):t.texImage2D(n.TEXTURE_2D,ne,F,q.width,q.height,0,re,Ae,q.data);A.generateMipmaps=!1}else ie?(ue&&t.texStorage2D(n.TEXTURE_2D,Le,F,Z.width,Z.height),de&&Vt(A,Z,re,Ae)):t.texImage2D(n.TEXTURE_2D,0,F,Z.width,Z.height,0,re,Ae,Z.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){ie&&ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Le,F,te[0].width,te[0].height,Z.depth);for(let ne=0,ke=te.length;ne<ke;ne++)if(q=te[ne],A.format!==zn)if(re!==null)if(ie){if(de)if(A.layerUpdates.size>0){const Re=su(q.width,q.height,A.format,A.type);for(const fe of A.layerUpdates){const He=q.data.subarray(fe*Re/q.data.BYTES_PER_ELEMENT,(fe+1)*Re/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,fe,q.width,q.height,1,re,He)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Z.depth,re,q.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ne,F,q.width,q.height,Z.depth,0,q.data,0,0);else Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?de&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,Z.depth,re,Ae,q.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ne,F,q.width,q.height,Z.depth,0,re,Ae,q.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{ie&&ue&&t.texStorage2D(n.TEXTURE_2D,Le,F,te[0].width,te[0].height);for(let ne=0,ke=te.length;ne<ke;ne++)q=te[ne],A.format!==zn?re!==null?ie?de&&t.compressedTexSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,re,q.data):t.compressedTexImage2D(n.TEXTURE_2D,ne,F,q.width,q.height,0,q.data):Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?de&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,q.width,q.height,re,Ae,q.data):t.texImage2D(n.TEXTURE_2D,ne,F,q.width,q.height,0,re,Ae,q.data)}else if(A.isDataArrayTexture)if(ie){if(ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Le,F,Z.width,Z.height,Z.depth),de)if(A.layerUpdates.size>0){const ne=su(Z.width,Z.height,A.format,A.type);for(const ke of A.layerUpdates){const Re=Z.data.subarray(ke*ne/Z.data.BYTES_PER_ELEMENT,(ke+1)*ne/Z.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ke,Z.width,Z.height,1,re,Ae,Re)}A.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,re,Ae,Z.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,F,Z.width,Z.height,Z.depth,0,re,Ae,Z.data);else if(A.isData3DTexture)ie?(ue&&t.texStorage3D(n.TEXTURE_3D,Le,F,Z.width,Z.height,Z.depth),de&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,re,Ae,Z.data)):t.texImage3D(n.TEXTURE_3D,0,F,Z.width,Z.height,Z.depth,0,re,Ae,Z.data);else if(A.isFramebufferTexture){if(ue)if(ie)t.texStorage2D(n.TEXTURE_2D,Le,F,Z.width,Z.height);else{let ne=Z.width,ke=Z.height;for(let Re=0;Re<Le;Re++)t.texImage2D(n.TEXTURE_2D,Re,F,ne,ke,0,re,Ae,null),ne>>=1,ke>>=1}}else if(A.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){const ne=n.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==ne){ne.appendChild(Z),h.add(A),ne.onpaint=He=>{const Lt=He.changedElements;for(const En of h)Lt.includes(En.image)&&(En.needsUpdate=!0)},ne.requestPaint();return}let ke;try{ke=ne.getElementImageDefaultSize(Z)}catch(He){if(He.name!=="InvalidStateError")throw He;ne.requestPaint();return}const Re=Math.ceil(ke.width),fe=Math.ceil(ke.height);if(Re===0||fe===0)return;(ue||T.__width!==Re||T.__height!==fe)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Re,fe,0,n.RGBA,n.UNSIGNED_BYTE,null),T.__width=Re,T.__height=fe),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,Z,{width:Re,height:fe}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&ue){const ne=Be(te[0]);t.texStorage2D(n.TEXTURE_2D,Le,F,ne.width,ne.height)}for(let ne=0,ke=te.length;ne<ke;ne++)q=te[ne],ie?de&&t.texSubImage2D(n.TEXTURE_2D,ne,0,0,re,Ae,q):t.texImage2D(n.TEXTURE_2D,ne,F,re,Ae,q);A.generateMipmaps=!1}else if(ie){if(ue){const ne=Be(Z);t.texStorage2D(n.TEXTURE_2D,Le,F,ne.width,ne.height)}de&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,re,Ae,Z)}else t.texImage2D(n.TEXTURE_2D,0,F,re,Ae,Z);E(A)&&A.mipmapsAutoUpdate===!0&&y(ee),oe.__version=se.version,A.onUpdate&&A.onUpdate(A)}T.__version=A.version}function fn(T,A,O){if(A.image.length!==6)return;const ee=vt(T,A),$=A.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+O);const se=i.get($);if($.version!==se.__version||ee===!0){t.activeTexture(n.TEXTURE0+O);const oe=Je.getPrimaries(Je.workingColorSpace),Y=A.colorSpace===Si?null:Je.getPrimaries(A.colorSpace),Z=A.colorSpace===Si||oe===Y?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);const re=A.isCompressedTexture||A.image[0].isCompressedTexture,Ae=A.image[0]&&A.image[0].isDataTexture,F=[];for(let fe=0;fe<6;fe++)!re&&!Ae?F[fe]=M(A.image[fe],!0,s.maxCubemapSize):F[fe]=Ae?A.image[fe].image:A.image[fe],F[fe]=Pe(A,F[fe]);const q=F[0],te=r.convert(A.format,A.colorSpace),ie=r.convert(A.type);let ue=b(A.internalFormat,te,ie,A.normalized,A.colorSpace);const de=A.isVideoTexture!==!0,Le=se.__version===void 0||ee===!0,ne=$.dataReady;let ke=S(A,q);ot(n.TEXTURE_CUBE_MAP,A);let Re;if(A.isDepthTexture){if(ue=g(A.format===$n,A.type),Le)if(de)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ue,q.width,q.height);else for(let fe=0;fe<6;fe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,q.width,q.height,0,te,ie,null)}else if(re){de&&Le&&t.texStorage2D(n.TEXTURE_CUBE_MAP,ke,ue,q.width,q.height);for(let fe=0;fe<6;fe++){Re=F[fe].mipmaps;for(let He=0;He<Re.length;He++){const Lt=Re[He];A.format!==zn?te!==null?de?ne&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,0,0,Lt.width,Lt.height,te,Lt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,ue,Lt.width,Lt.height,0,Lt.data):Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):de?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,0,0,Lt.width,Lt.height,te,ie,Lt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,ue,Lt.width,Lt.height,0,te,ie,Lt.data)}}}else{if(Re=A.mipmaps,de&&Le){Re.length>0&&ke++;const fe=Be(F[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,ke,ue,fe.width,fe.height)}for(let fe=0;fe<6;fe++)if(Ae){de?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,F[fe].width,F[fe].height,te,ie,F[fe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,F[fe].width,F[fe].height,0,te,ie,F[fe].data);for(let He=0;He<Re.length;He++){const En=Re[He].image[fe].image;de?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,0,0,En.width,En.height,te,ie,En.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,ue,En.width,En.height,0,te,ie,En.data)}}else{de?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,te,ie,F[fe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,ue,te,ie,F[fe]);for(let He=0;He<Re.length;He++){const Lt=Re[He];de?ne&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,0,0,te,ie,Lt.image[fe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,ue,te,ie,Lt.image[fe])}}}E(A)&&A.mipmapsAutoUpdate===!0&&y(n.TEXTURE_CUBE_MAP),se.__version=$.version,A.onUpdate&&A.onUpdate(A)}T.__version=A.version}function Mt(T,A,O,ee,$,se){const oe=r.convert(O.format,O.colorSpace),Y=r.convert(O.type),Z=b(O.internalFormat,oe,Y,O.normalized,O.colorSpace),re=i.get(A),Ae=i.get(O);if(Ae.__renderTarget=A,!re.__hasExternalTextures){const F=Math.max(1,A.width>>se),q=Math.max(1,A.height>>se);$===n.TEXTURE_3D||$===n.TEXTURE_2D_ARRAY?t.texImage3D($,se,Z,F,q,A.depth,0,oe,Y,null):t.texImage2D($,se,Z,F,q,0,oe,Y,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),ae(A)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ee,$,Ae.__webglTexture,0,At(A)):($===n.TEXTURE_2D||$>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ee,$,Ae.__webglTexture,se),t.bindFramebuffer(n.FRAMEBUFFER,null)}function yn(T,A,O){if(n.bindRenderbuffer(n.RENDERBUFFER,T),A.depthBuffer){const ee=A.depthTexture,$=ee&&ee.isDepthTexture?ee.type:null,se=g(A.stencilBuffer,$),oe=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ae(A)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(A),se,A.width,A.height):O?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(A),se,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,se,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,oe,n.RENDERBUFFER,T)}else{const ee=A.textures;for(let $=0;$<ee.length;$++){const se=ee[$],oe=r.convert(se.format,se.colorSpace),Y=r.convert(se.type),Z=b(se.internalFormat,oe,Y,se.normalized,se.colorSpace);ae(A)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(A),Z,A.width,A.height):O?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(A),Z,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,Z,A.width,A.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Wt(T,A,O){const ee=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const $=i.get(A.depthTexture);$.__renderTarget=A;const se=ee?A.depthTexture.image[0]:A.depthTexture.image;(!$.__webglTexture||se.width!==A.width||se.height!==A.height)&&(se.width=A.width,se.height=A.height,A.depthTexture.needsUpdate=!0),ee?_e(A.depthTexture,0):ge(A.depthTexture,0);const oe=$.__webglTexture,Y=At(A),Z=ee?n.TEXTURE_CUBE_MAP_POSITIVE_X+O:n.TEXTURE_2D,re=A.depthTexture.format===$n?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(A.depthTexture.format===oi)ae(A)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,Z,oe,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,re,Z,oe,0);else if(A.depthTexture.format===$n)ae(A)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,Z,oe,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,re,Z,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function rn(T){const A=i.get(T),O=T.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==T.depthTexture){const ee=T.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),ee){const $=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,ee.removeEventListener("dispose",$)};ee.addEventListener("dispose",$),A.__depthDisposeCallback=$}A.__boundDepthTexture=ee}if(T.depthTexture&&!A.__autoAllocateDepthBuffer)if(O)for(let ee=0;ee<6;ee++)Wt(A.__webglFramebuffer[ee],T,ee);else T.texture.mipmaps.length>0?Wt(A.__webglFramebuffer[0],T,0):Wt(A.__webglFramebuffer,T,0);else if(O){A.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[ee]),A.__webglDepthbuffer[ee]===void 0)A.__webglDepthbuffer[ee]=n.createRenderbuffer(),yn(A.__webglDepthbuffer[ee],T,!1);else{const $=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,se=A.__webglDepthbuffer[ee];n.bindRenderbuffer(n.RENDERBUFFER,se),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,se)}}else if(T.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=n.createRenderbuffer(),yn(A.__webglDepthbuffer,T,!1);else{const $=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,se=A.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,se),n.framebufferRenderbuffer(n.FRAMEBUFFER,$,n.RENDERBUFFER,se)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function pn(T,A,O){const ee=i.get(T);A!==void 0&&Mt(ee.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),O!==void 0&&rn(T)}function mn(T){const A=T.texture,O=i.get(T),ee=i.get(A);T.addEventListener("dispose",B),C(T);const $=T.textures,se=T.isWebGLCubeRenderTarget===!0,oe=$.length>1;if(oe||(ee.__webglTexture===void 0&&(ee.__webglTexture=n.createTexture()),ee.__version=A.version,a.memory.textures++),se){O.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(A.mipmaps.length>0){O.__webglFramebuffer[Y]=[];for(let Z=0;Z<A.mipmaps.length;Z++)O.__webglFramebuffer[Y][Z]=n.createFramebuffer()}else O.__webglFramebuffer[Y]=n.createFramebuffer()}else{if(A.mipmaps.length>0){O.__webglFramebuffer=[];for(let Y=0;Y<A.mipmaps.length;Y++)O.__webglFramebuffer[Y]=n.createFramebuffer()}else O.__webglFramebuffer=n.createFramebuffer();if(oe)for(let Y=0,Z=$.length;Y<Z;Y++){const re=i.get($[Y]);re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture(),a.memory.textures++)}if(T.samples>0&&ae(T)===!1){O.__webglMultisampledFramebuffer=n.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let Y=0;Y<$.length;Y++){const Z=$[Y];O.__webglColorRenderbuffer[Y]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,O.__webglColorRenderbuffer[Y]);const re=r.convert(Z.format,Z.colorSpace),Ae=r.convert(Z.type),F=b(Z.internalFormat,re,Ae,Z.normalized,Z.colorSpace,T.isXRRenderTarget===!0),q=At(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,q,F,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Y,n.RENDERBUFFER,O.__webglColorRenderbuffer[Y])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(O.__webglDepthRenderbuffer=n.createRenderbuffer(),yn(O.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(se){t.bindTexture(n.TEXTURE_CUBE_MAP,ee.__webglTexture),ot(n.TEXTURE_CUBE_MAP,A);for(let Y=0;Y<6;Y++)if(A.mipmaps.length>0)for(let Z=0;Z<A.mipmaps.length;Z++)Mt(O.__webglFramebuffer[Y][Z],T,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else Mt(O.__webglFramebuffer[Y],T,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);E(A)?y(n.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(oe){for(let Y=0,Z=$.length;Y<Z;Y++){const re=$[Y],Ae=i.get(re);let F=n.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(F=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(F,Ae.__webglTexture),ot(F,re),Mt(O.__webglFramebuffer,T,re,n.COLOR_ATTACHMENT0+Y,F,0),E(re)&&y(F)}t.unbindTexture()}else{let Y=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(Y=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Y,ee.__webglTexture),ot(Y,A),A.mipmaps.length>0)for(let Z=0;Z<A.mipmaps.length;Z++)Mt(O.__webglFramebuffer[Z],T,A,n.COLOR_ATTACHMENT0,Y,Z);else Mt(O.__webglFramebuffer,T,A,n.COLOR_ATTACHMENT0,Y,0);E(A)?y(Y):A.mipmaps.length>0&&n.texParameteri(Y,n.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}T.depthBuffer&&rn(T)}function I(T){const A=T.textures;for(let O=0,ee=A.length;O<ee;O++){const $=A[O];if(E($)&&$.mipmapsAutoUpdate===!0){const se=R(T),oe=i.get($).__webglTexture;t.bindTexture(se,oe),y(se),t.unbindTexture()}}}const gn=[];function St(T){if(T.samples>0){if(ae(T)===!1){const A=T.textures,O=T.width,ee=T.height;let $=n.COLOR_BUFFER_BIT;const se=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=i.get(T),Y=A.length>1;if(Y)for(let re=0;re<A.length;re++)t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let re=0;re<A.length;re++){if(T.resolveDepthBuffer&&(T.depthBuffer&&($|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&($|=n.STENCIL_BUFFER_BIT)),Y){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const Ae=i.get(A[re]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ae,0)}n.blitFramebuffer(0,0,O,ee,0,0,O,ee,$,n.NEAREST),o===!0&&(gn.length=0,gn.push(n.COLOR_ATTACHMENT0+re),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&gn.push(se),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,gn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Y)for(let re=0;re<A.length;re++){t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const Ae=i.get(A[re]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,oe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+re,n.TEXTURE_2D,Ae,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&o){const A=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[A])}}}function At(T){return Math.min(s.maxSamples,T.samples)}function ae(T){const A=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Bt(T){const A=a.render.frame;u.get(T)!==A&&(u.set(T,A),T.update())}function Pe(T,A){const O=T.colorSpace,ee=T.format,$=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||O!==ca&&O!==Si&&(Je.getTransfer(O)===ct?(ee!==zn||$!==un)&&Ne("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):rt("WebGLTextures: Unsupported texture color space:",O)),A}function Be(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(l.width=T.naturalWidth||T.width,l.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(l.width=T.displayWidth,l.height=T.displayHeight):(l.width=T.width,l.height=T.height),l}this.allocateTextureUnit=Xe,this.resetTextureUnits=j,this.getTextureUnits=me,this.setTextureUnits=Se,this.setTexture2D=ge,this.setTexture2DArray=xe,this.setTexture3D=Ce,this.setTextureCube=_e,this.rebindTextures=pn,this.setupRenderTarget=mn,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=St,this.setupDepthRenderbuffer=rn,this.setupFrameBufferTexture=Mt,this.useMultisampledRTT=ae,this.dispose=k}function L1(n,e){function t(i,s=Si){let r;const a=Je.getTransfer(s);if(i===un)return n.UNSIGNED_BYTE;if(i===El)return n.UNSIGNED_SHORT_4_4_4_4;if(i===bl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===uh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===hh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===lh)return n.BYTE;if(i===ch)return n.SHORT;if(i===or)return n.UNSIGNED_SHORT;if(i===yl)return n.INT;if(i===Vn)return n.UNSIGNED_INT;if(i===Mn)return n.FLOAT;if(i===Wn)return n.HALF_FLOAT;if(i===dh)return n.ALPHA;if(i===fh)return n.RGB;if(i===zn)return n.RGBA;if(i===oi)return n.DEPTH_COMPONENT;if(i===$n)return n.DEPTH_STENCIL;if(i===Rl)return n.RED;if(i===Tl)return n.RED_INTEGER;if(i===qi)return n.RG;if(i===wl)return n.RG_INTEGER;if(i===Cl)return n.RGBA_INTEGER;if(i===jr||i===ea||i===ta||i===na)if(a===ct)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===jr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===jr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ea)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ta)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===na)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Co||i===Fo||i===Po||i===Lo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Co)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Fo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Po)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Lo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Do||i===Bo||i===Io||i===No||i===Uo||i===oa||i===Oo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Do||i===Bo)return a===ct?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Io)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===No)return r.COMPRESSED_R11_EAC;if(i===Uo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===oa)return r.COMPRESSED_RG11_EAC;if(i===Oo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Go||i===ko||i===zo||i===Ho||i===Vo||i===Wo||i===Xo||i===qo||i===Yo||i===Zo||i===Ko||i===Qo||i===$o||i===Jo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Go)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ko)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===zo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ho)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Vo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Wo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Xo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===qo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Yo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Zo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ko)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Qo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===$o)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Jo)return a===ct?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===jo||i===el||i===tl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===jo)return a===ct?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===el)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===nl||i===il||i===la||i===sl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===nl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===il)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===la)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===sl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===xs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const D1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,B1=`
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

}`;class I1{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new Th(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Ci({vertexShader:D1,fragmentShader:B1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new jt(new Ma(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class N1 extends Zi{constructor(e,t){super();const i=this;let s=null,r=1,a=null,c="local-floor",o=1,l=null,u=null,h=null,d=null,f=null,m=null;const v=typeof XRWebGLBinding<"u",p=new I1,_={},M=t.getContextAttributes();let E=null,y=null;const R=[],b=[],g=new We;let S=null,C=null;const w=new Pn;w.viewport=new _t;const P=new Pn;P.viewport=new _t;const B=[w,P],L=new Wp;let N=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ge=R[K];return ge===void 0&&(ge=new Za,R[K]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(K){let ge=R[K];return ge===void 0&&(ge=new Za,R[K]=ge),ge.getGripSpace()},this.getHand=function(K){let ge=R[K];return ge===void 0&&(ge=new Za,R[K]=ge),ge.getHandSpace()};function Q(K){const ge=b.indexOf(K.inputSource);if(ge===-1)return;const xe=R[ge];xe!==void 0&&(xe.update(K.inputSource,K.frame,l||a),xe.dispatchEvent({type:K.type,data:K.inputSource}))}function U(){s.removeEventListener("select",Q),s.removeEventListener("selectstart",Q),s.removeEventListener("selectend",Q),s.removeEventListener("squeeze",Q),s.removeEventListener("squeezestart",Q),s.removeEventListener("squeezeend",Q),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",J);for(let K=0;K<R.length;K++){const ge=b[K];ge!==null&&(b[K]=null,R[K].disconnect(ge))}N=null,k=null,p.reset();for(const K in _)delete _[K];if(e.setRenderTarget(E),f=null,d=null,h=null,s=null,y=null,Xe.stop(),i.isPresenting=!1,e.setPixelRatio(S),e.setSize(g.width,g.height,!1),C!==null){const K=C.camera;K.fov=C.fov,K.zoom=C.zoom,K.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&Ne("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){c=K,i.isPresenting===!0&&Ne("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",Q),s.addEventListener("selectstart",Q),s.addEventListener("selectend",Q),s.addEventListener("squeeze",Q),s.addEventListener("squeezestart",Q),s.addEventListener("squeezeend",Q),s.addEventListener("end",U),s.addEventListener("inputsourceschange",J),M.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(g),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let xe=null,Ce=null,_e=null;M.depth&&(_e=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,xe=M.stencil?$n:oi,Ce=M.stencil?xs:Vn);const Ue={colorFormat:t.RGBA8,depthFormat:_e,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(Ue),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Hn(d.textureWidth,d.textureHeight,{format:zn,type:un,depthTexture:new ys(d.textureWidth,d.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,xe),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{const xe={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,xe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Hn(f.framebufferWidth,f.framebufferHeight,{format:zn,type:un,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(o),l=null,a=await s.requestReferenceSpace(c),Xe.setContext(s),Xe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function J(K){for(let ge=0;ge<K.removed.length;ge++){const xe=K.removed[ge],Ce=b.indexOf(xe);Ce>=0&&(b[Ce]=null,R[Ce].disconnect(xe))}for(let ge=0;ge<K.added.length;ge++){const xe=K.added[ge];let Ce=b.indexOf(xe);if(Ce===-1){for(let Ue=0;Ue<R.length;Ue++)if(Ue>=b.length){b.push(xe),Ce=Ue;break}else if(b[Ue]===null){b[Ue]=xe,Ce=Ue;break}if(Ce===-1)break}const _e=R[Ce];_e&&_e.connect(xe)}}function X(K,ge){ge===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ge.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let ge=K.near,xe=K.far;p.texture!==null&&(p.depthNear>0&&(ge=p.depthNear),p.depthFar>0&&(xe=p.depthFar)),L.near=P.near=w.near=ge,L.far=P.far=w.far=xe,(N!==L.near||k!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),N=L.near,k=L.far),L.layers.mask=K.layers.mask|6,w.layers.mask=L.layers.mask&-5,P.layers.mask=L.layers.mask&-3;const Ce=K.parent,_e=L.cameras;X(L,Ce);for(let Ue=0;Ue<_e.length;Ue++)X(_e[Ue],Ce);L.projectionMatrix.copy(w.projectionMatrix),L.projectionMatrixInverse.copy(w.projectionMatrixInverse),C===null&&K.isPerspectiveCamera&&(C={camera:K,fov:K.fov,zoom:K.zoom}),j(K,L,Ce)};function j(K,ge,xe){xe===null?K.matrix.copy(ge.matrixWorld):(K.matrix.copy(xe.matrixWorld),K.matrix.invert(),K.matrix.multiply(ge.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ge.projectionMatrix),K.projectionMatrixInverse.copy(ge.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=al*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&f===null))return o},this.setFoveation=function(K){o=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(L)},this.getCameraTexture=function(K){return _[K]};let me=null;function Se(K,ge){if(u=ge.getViewerPose(l||a),m=ge,u!==null){const xe=u.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let Ce=!1;xe.length!==L.cameras.length&&(L.cameras.length=0,Ce=!0);for(let Fe=0;Fe<xe.length;Fe++){const ot=xe[Fe];let vt=null;if(f!==null)vt=f.getViewport(ot);else{const Vt=h.getViewSubImage(d,ot);vt=Vt.viewport,Fe===0&&(e.setRenderTargetTextures(y,Vt.colorTexture,Vt.depthStencilTexture),e.setRenderTarget(y))}let Ze=B[Fe];Ze===void 0&&(Ze=new Pn,Ze.layers.enable(Fe),Ze.viewport=new _t,B[Fe]=Ze),Ze.matrix.fromArray(ot.transform.matrix),Ze.matrix.decompose(Ze.position,Ze.quaternion,Ze.scale),Ze.projectionMatrix.fromArray(ot.projectionMatrix),Ze.projectionMatrixInverse.copy(Ze.projectionMatrix).invert(),Ze.viewport.set(vt.x,vt.y,vt.width,vt.height),Fe===0&&(L.matrix.copy(Ze.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Ce===!0&&L.cameras.push(Ze)}const _e=s.enabledFeatures;if(_e&&_e.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){h=i.getBinding();const Fe=h.getDepthInformation(xe[0]);Fe&&Fe.isValid&&Fe.texture&&p.init(Fe,s.renderState)}if(_e&&_e.includes("camera-access")&&v){e.state.unbindTexture(),h=i.getBinding();for(let Fe=0;Fe<xe.length;Fe++){const ot=xe[Fe].camera;if(ot){let vt=_[ot];vt||(vt=new Th,_[ot]=vt);const Ze=h.getCameraImage(ot);vt.sourceTexture=Ze}}}}for(let xe=0;xe<R.length;xe++){const Ce=b[xe],_e=R[xe];Ce!==null&&_e!==void 0&&_e.update(Ce,ge,l||a)}me&&me(K,ge),ge.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ge}),m=null}const Xe=new Bh;Xe.setAnimationLoop(Se),this.setAnimationLoop=function(K){me=K},this.dispose=function(){}}}const U1=new ut,Xh=new Ie;Xh.set(-1,0,0,0,1,0,0,0,1);function O1(n,e){function t(p,_){p.matrixAutoUpdate===!0&&p.updateMatrix(),_.value.copy(p.matrix)}function i(p,_){_.color.getRGB(p.fogColor.value,wh(n)),_.isFog?(p.fogNear.value=_.near,p.fogFar.value=_.far):_.isFogExp2&&(p.fogDensity.value=_.density)}function s(p,_,M,E,y){_.isNodeMaterial?_.uniformsNeedUpdate=!1:_.isMeshBasicMaterial?r(p,_):_.isMeshLambertMaterial?(r(p,_),_.envMap&&(p.envMapIntensity.value=_.envMapIntensity)):_.isMeshToonMaterial?(r(p,_),h(p,_)):_.isMeshPhongMaterial?(r(p,_),u(p,_),_.envMap&&(p.envMapIntensity.value=_.envMapIntensity)):_.isMeshStandardMaterial?(r(p,_),d(p,_),_.isMeshPhysicalMaterial&&f(p,_,y)):_.isMeshMatcapMaterial?(r(p,_),m(p,_)):_.isMeshDepthMaterial?r(p,_):_.isMeshDistanceMaterial?(r(p,_),v(p,_)):_.isMeshNormalMaterial?r(p,_):_.isLineBasicMaterial?(a(p,_),_.isLineDashedMaterial&&c(p,_)):_.isPointsMaterial?o(p,_,M,E):_.isSpriteMaterial?l(p,_):_.isShadowMaterial?(p.color.value.copy(_.color),p.opacity.value=_.opacity):_.isShaderMaterial&&(_.uniformsNeedUpdate=!1)}function r(p,_){p.opacity.value=_.opacity,_.color&&p.diffuse.value.copy(_.color),_.emissive&&p.emissive.value.copy(_.emissive).multiplyScalar(_.emissiveIntensity),_.map&&(p.map.value=_.map,t(_.map,p.mapTransform)),_.alphaMap&&(p.alphaMap.value=_.alphaMap,t(_.alphaMap,p.alphaMapTransform)),_.bumpMap&&(p.bumpMap.value=_.bumpMap,t(_.bumpMap,p.bumpMapTransform),p.bumpScale.value=_.bumpScale,_.side===nn&&(p.bumpScale.value*=-1)),_.normalMap&&(p.normalMap.value=_.normalMap,t(_.normalMap,p.normalMapTransform),p.normalScale.value.copy(_.normalScale),_.side===nn&&p.normalScale.value.negate()),_.displacementMap&&(p.displacementMap.value=_.displacementMap,t(_.displacementMap,p.displacementMapTransform),p.displacementScale.value=_.displacementScale,p.displacementBias.value=_.displacementBias),_.emissiveMap&&(p.emissiveMap.value=_.emissiveMap,t(_.emissiveMap,p.emissiveMapTransform)),_.specularMap&&(p.specularMap.value=_.specularMap,t(_.specularMap,p.specularMapTransform)),_.alphaTest>0&&(p.alphaTest.value=_.alphaTest);const M=e.get(_),E=M.envMap,y=M.envMapRotation;E&&(p.envMap.value=E,p.envMapRotation.value.setFromMatrix4(U1.makeRotationFromEuler(y)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Xh),p.reflectivity.value=_.reflectivity,p.ior.value=_.ior,p.refractionRatio.value=_.refractionRatio),_.lightMap&&(p.lightMap.value=_.lightMap,p.lightMapIntensity.value=_.lightMapIntensity,t(_.lightMap,p.lightMapTransform)),_.aoMap&&(p.aoMap.value=_.aoMap,p.aoMapIntensity.value=_.aoMapIntensity,t(_.aoMap,p.aoMapTransform))}function a(p,_){p.diffuse.value.copy(_.color),p.opacity.value=_.opacity,_.map&&(p.map.value=_.map,t(_.map,p.mapTransform))}function c(p,_){p.dashSize.value=_.dashSize,p.totalSize.value=_.dashSize+_.gapSize,p.scale.value=_.scale}function o(p,_,M,E){p.diffuse.value.copy(_.color),p.opacity.value=_.opacity,p.size.value=_.size*M,p.scale.value=E*.5,_.map&&(p.map.value=_.map,t(_.map,p.uvTransform)),_.alphaMap&&(p.alphaMap.value=_.alphaMap,t(_.alphaMap,p.alphaMapTransform)),_.alphaTest>0&&(p.alphaTest.value=_.alphaTest)}function l(p,_){p.diffuse.value.copy(_.color),p.opacity.value=_.opacity,p.rotation.value=_.rotation,_.map&&(p.map.value=_.map,t(_.map,p.mapTransform)),_.alphaMap&&(p.alphaMap.value=_.alphaMap,t(_.alphaMap,p.alphaMapTransform)),_.alphaTest>0&&(p.alphaTest.value=_.alphaTest)}function u(p,_){p.specular.value.copy(_.specular),p.shininess.value=Math.max(_.shininess,1e-4)}function h(p,_){_.gradientMap&&(p.gradientMap.value=_.gradientMap)}function d(p,_){p.metalness.value=_.metalness,_.metalnessMap&&(p.metalnessMap.value=_.metalnessMap,t(_.metalnessMap,p.metalnessMapTransform)),p.roughness.value=_.roughness,_.roughnessMap&&(p.roughnessMap.value=_.roughnessMap,t(_.roughnessMap,p.roughnessMapTransform)),_.envMap&&(p.envMapIntensity.value=_.envMapIntensity)}function f(p,_,M){p.ior.value=_.ior,_.diffuseRoughness>0&&(p.diffuseRoughness.value=_.diffuseRoughness,_.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=_.diffuseRoughnessMap,t(_.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),_.sheen>0&&(p.sheenColor.value.copy(_.sheenColor).multiplyScalar(_.sheen),p.sheenRoughness.value=_.sheenRoughness,_.sheenColorMap&&(p.sheenColorMap.value=_.sheenColorMap,t(_.sheenColorMap,p.sheenColorMapTransform)),_.sheenRoughnessMap&&(p.sheenRoughnessMap.value=_.sheenRoughnessMap,t(_.sheenRoughnessMap,p.sheenRoughnessMapTransform))),_.clearcoat>0&&(p.clearcoat.value=_.clearcoat,p.clearcoatRoughness.value=_.clearcoatRoughness,_.clearcoatMap&&(p.clearcoatMap.value=_.clearcoatMap,t(_.clearcoatMap,p.clearcoatMapTransform)),_.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=_.clearcoatRoughnessMap,t(_.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),_.clearcoatNormalMap&&(p.clearcoatNormalMap.value=_.clearcoatNormalMap,t(_.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(_.clearcoatNormalScale),_.side===nn&&p.clearcoatNormalScale.value.negate())),_.dispersion>0&&(p.dispersion.value=_.dispersion),_.retroreflectivity>0&&(p.retroreflectivity.value=_.retroreflectivity),_.iridescence>0&&(p.iridescence.value=_.iridescence,p.iridescenceIOR.value=_.iridescenceIOR,p.iridescenceThicknessMinimum.value=_.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=_.iridescenceThicknessMaximum,_.iridescenceMap&&(p.iridescenceMap.value=_.iridescenceMap,t(_.iridescenceMap,p.iridescenceMapTransform)),_.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=_.iridescenceThicknessMap,t(_.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),_.transmission>0&&(p.transmission.value=_.transmission,p.transmissionSamplerMap.value=M.texture,p.transmissionSamplerSize.value.set(M.width,M.height),_.transmissionMap&&(p.transmissionMap.value=_.transmissionMap,t(_.transmissionMap,p.transmissionMapTransform)),p.thickness.value=_.thickness,_.thicknessMap&&(p.thicknessMap.value=_.thicknessMap,t(_.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=_.attenuationDistance,p.attenuationColor.value.copy(_.attenuationColor)),_.anisotropy>0&&(p.anisotropyVector.value.set(_.anisotropy*Math.cos(_.anisotropyRotation),_.anisotropy*Math.sin(_.anisotropyRotation)),_.anisotropyMap&&(p.anisotropyMap.value=_.anisotropyMap,t(_.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=_.specularIntensity,p.specularColor.value.copy(_.specularColor),_.specularColorMap&&(p.specularColorMap.value=_.specularColorMap,t(_.specularColorMap,p.specularColorMapTransform)),_.specularIntensityMap&&(p.specularIntensityMap.value=_.specularIntensityMap,t(_.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,_){_.matcap&&(p.matcap.value=_.matcap)}function v(p,_){const M=e.get(_).light;p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),p.nearDistance.value=M.shadow.camera.near,p.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function G1(n,e,t,i){let s={},r={};function a(M,E){const y=E.program;i.uniformBlockBinding(M,y,s[M.id])}function c(M,E){let y=s[M.id];y===void 0&&(m(M),y=o(M),s[M.id]=y,M.addEventListener("dispose",p));const R=E.program;i.updateUBOMapping(M,R);const b=e.render.frame;r[M.id]!==b&&(l(M),r[M.id]=b)}function o(M){const E=n.createBuffer(),y=M.__size,R=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,y,R),n.bindBuffer(n.UNIFORM_BUFFER,null),E}function l(M){const E=s[M.id],y=M.uniforms,R=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let b=0,g=y.length;b<g;b++){const S=y[b];if(Array.isArray(S))for(let C=0,w=S.length;C<w;C++)u(S[C],b,C,R);else u(S,b,0,R)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(M,E,y,R){if(d(M,E,y,R)===!0){const b=M.__offset,g=M.value;if(Array.isArray(g)){let S=0;for(let C=0;C<g.length;C++){const w=g[C],P=v(w,!0);h(w,M.__data,S),S+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else h(g,M.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,b,M.__data)}}function h(M,E,y){typeof M=="number"||typeof M=="boolean"?E[y]=M:M.isMatrix3?(E[y]=M.elements[0],E[y+1]=M.elements[1],E[y+2]=M.elements[2],E[y+3]=0,E[y+4]=M.elements[3],E[y+5]=M.elements[4],E[y+6]=M.elements[5],E[y+7]=0,E[y+8]=M.elements[6],E[y+9]=M.elements[7],E[y+10]=M.elements[8],E[y+11]=0):ArrayBuffer.isView(M)?E.set(M.subarray(0,E.length-y),y):M.toArray(E,y)}function d(M,E,y,R){const b=M.value,g=E+"_"+y;if(Array.isArray(b)){R[g]===void 0&&(R[g]=[]);const S=R[g];let C=!1;for(let w=0;w<b.length;w++)f(b[w],S,w)===!0&&(C=!0);return C}return f(b,R,g)}function f(M,E,y){if(E[y]===void 0)return typeof M=="number"||typeof M=="boolean"?E[y]=M:ArrayBuffer.isView(M)?E[y]=M.slice():E[y]=M.clone(),!0;{const R=E[y];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return E[y]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(R.equals(M)===!1)return R.copy(M),!0}}return!1}function m(M){const E=M.uniforms;let y=0;const R=16;for(let g=0,S=E.length;g<S;g++){const C=Array.isArray(E[g])?E[g]:[E[g]];for(let w=0,P=C.length;w<P;w++){const B=C[w],L=Array.isArray(B.value)?B.value:[B.value],N=Array.isArray(E[g])||Array.isArray(B.value);let k=y;for(let U=0,J=L.length;U<J;U++){const X=L[U],j=v(X,N),me=y%R,Se=me%j.boundary,Xe=me+Se;y+=Se,Xe!==0&&R-Xe<j.storage&&(y+=R-Xe),U===0&&(k=y),y+=j.storage}const Q=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new Q((y-k)/Float32Array.BYTES_PER_ELEMENT),B.__offset=k}}const b=y%R;return b>0&&(y+=R-b),M.__size=y,M.__cache={},this}function v(M,E){const y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=16,y.storage=48):M.isMatrix4?(y.boundary=16,y.storage=64):M.isTexture?Ne("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(y.boundary=16,y.storage=M.byteLength):Ne("WebGLRenderer: Unsupported uniform value type.",M),E===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function p(M){const E=M.target;E.removeEventListener("dispose",p),n.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function _(){for(const M in s)n.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:c,dispose:_}}const k1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Un=null;function z1(){return Un===null&&(Un=new yh(k1,16,16,qi,Wn),Un.name="DFG_LUT",Un.minFilter=tn,Un.magFilter=tn,Un.wrapS=ei,Un.wrapT=ei,Un.generateMipmaps=!1,Un.needsUpdate=!0),Un}class H1{constructor(e={}){const{canvas:t=ip(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:c=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=un}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;const v=f,p=new Set([Cl,wl,Tl]),_=new Set([un,Vn,or,xs,El,bl]),M=new Uint32Array(4),E=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]};let R=null,b=null;const g=[],S=[];let C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=si,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const w=this;let P=!1,B=null,L=null,N=null,k=null;this._outputColorSpace=ln;let Q=0,U=0,J=null,X=-1,j=null;const me=new _t,Se=new _t;let Xe=null;const K=new Oe(0);let ge=0,xe=t.width,Ce=t.height,_e=1,Ue=null,Pt=null;const Fe=new _t(0,0,xe,Ce),ot=new _t(0,0,xe,Ce);let vt=!1;const Ze=new cr,Vt=new Ll;let bt=!1,fn=!1;const Mt=new ut,yn=new z,Wt=new _t,rn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let pn=!1;function mn(){return J===null?_e:1}let I=i;function gn(x,D){return t.getContext(x,D)}let St,At,ae,Bt,Pe,Be,T,A,O,ee,$,se,oe,Y,Z,re,Ae,F,q,te,ie,ue,de;try{const x={alpha:!0,depth:s,stencil:r,antialias:c,premultipliedAlpha:o,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${xl}`),t.addEventListener("webglcontextlost",ke,!1),t.addEventListener("webglcontextrestored",Re,!1),t.addEventListener("webglcontextcreationerror",fe,!1),I===null){const D="webgl2";if(I=gn(D,x),I===null)throw gn(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Le()}catch(x){throw t.removeEventListener("webglcontextlost",ke,!1),t.removeEventListener("webglcontextrestored",Re,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),rt("WebGLRenderer: "+x.message),x}function Le(){St=new Xg(I),St.init(),ie=new L1(I,St),At=new Bg(I,St,e,ie),ae=new F1(I,St),At.reversedDepthBuffer&&d&&ae.buffers.depth.setReversed(!0),L=I.createFramebuffer(),N=I.createFramebuffer(),k=I.createFramebuffer(),Bt=new Zg(I),Pe=new g1,Be=new P1(I,St,ae,Pe,At,ie,Bt),T=new Wg(w),A=new qp(I),ue=new Lg(I,A),O=new qg(I,A,Bt,ue),ee=new Qg(I,O,A,ue,Bt),F=new Kg(I,At,Be),Z=new Ig(Pe),$=new m1(w,T,St,At,ue,Z),se=new O1(w,Pe),oe=new v1,Y=new E1(St),Ae=new Pg(w,T,ae,ee,m,o),re=new C1(w,ee,At),de=new G1(I,Bt,At,ae),q=new Dg(I,St,Bt),te=new Yg(I,St,Bt),Bt.programs=$.programs,w.capabilities=At,w.extensions=St,w.properties=Pe,w.renderLists=oe,w.shadowMap=re,w.state=ae,w.info=Bt}v!==un&&(C=new Jg(v,t.width,t.height,c,s,r));const ne=new N1(w,I);this.xr=ne,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const x=St.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=St.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(x){x===void 0||x===_e||(_e=x,this.setSize(xe,Ce,!1))},this.getSize=function(x){return x.set(xe,Ce)},this.setSize=function(x,D,W=!0){if(ne.isPresenting){Ne("WebGLRenderer: Can't change size while VR device is presenting.");return}xe=x,Ce=D,t.width=Math.floor(x*_e),t.height=Math.floor(D*_e),W===!0&&(t.style.width=x+"px",t.style.height=D+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,x,D)},this.getDrawingBufferSize=function(x){return x.set(xe*_e,Ce*_e).floor()},this.setDrawingBufferSize=function(x,D,W){xe=x,Ce=D,_e=W,t.width=Math.floor(x*W),t.height=Math.floor(D*W),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,x,D)},this.setEffects=function(x){if(v===un){rt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(x){for(let D=0;D<x.length;D++)if(x[D].isOutputPass===!0){Ne("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(x||[])},this.getCurrentViewport=function(x){return x.copy(me)},this.getViewport=function(x){return x.copy(Fe)},this.setViewport=function(x,D,W,G){x.isVector4?Fe.set(x.x,x.y,x.z,x.w):Fe.set(x,D,W,G),ae.viewport(me.copy(Fe).multiplyScalar(mn()).round())},this.getScissor=function(x){return x.copy(ot)},this.setScissor=function(x,D,W,G){x.isVector4?ot.set(x.x,x.y,x.z,x.w):ot.set(x,D,W,G),ae.scissor(Se.copy(ot).multiplyScalar(mn()).round())},this.getScissorTest=function(){return vt},this.setScissorTest=function(x){ae.setScissorTest(vt=x)},this.setOpaqueSort=function(x){Ue=x},this.setTransparentSort=function(x){Pt=x},this.getClearColor=function(x){return x.copy(Ae.getClearColor())},this.setClearColor=function(){Ae.setClearColor(...arguments)},this.getClearAlpha=function(){return Ae.getClearAlpha()},this.setClearAlpha=function(){Ae.setClearAlpha(...arguments)},this.clear=function(x=!0,D=!0,W=!0){let G=0;if(x){let H=!1;if(J!==null){const le=J.texture.format;H=p.has(le)}if(H){const le=J.texture.type,ye=_.has(le),ce=Ae.getClearColor(),ve=Ae.getClearAlpha(),we=ce.r,De=ce.g,Ke=ce.b;ye?(M[0]=we,M[1]=De,M[2]=Ke,M[3]=ve,I.clearBufferuiv(I.COLOR,0,M)):(E[0]=we,E[1]=De,E[2]=Ke,E[3]=ve,I.clearBufferiv(I.COLOR,0,E))}else G|=I.COLOR_BUFFER_BIT}D&&(G|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(G|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&I.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(x){x.setRenderer(this),B=x},this.dispose=function(){t.removeEventListener("webglcontextlost",ke,!1),t.removeEventListener("webglcontextrestored",Re,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),C!==null&&C.dispose(),Ae.dispose(),oe.dispose(),Y.dispose(),Be.dispose(),Pe.dispose(),T.dispose(),ee.dispose(),O.dispose(),ue.dispose(),de.dispose(),$.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",ic),ne.removeEventListener("sessionend",sc),Fi.stop()};function ke(x){x.preventDefault(),Fc("WebGLRenderer: Context Lost."),P=!0}function Re(){Fc("WebGLRenderer: Context Restored."),P=!1;const x=Bt.autoReset,D=re.enabled,W=re.autoUpdate,G=re.needsUpdate,H=re.type;Le(),Bt.autoReset=x,re.enabled=D,re.autoUpdate=W,re.needsUpdate=G,re.type=H}function fe(x){rt("WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function He(x){const D=x.target;D.removeEventListener("dispose",He),Lt(D)}function Lt(x){En(x),Pe.remove(x)}function En(x){const D=Pe.get(x).programs;D!==void 0&&(D.forEach(function(W){$.releaseProgram(W)}),(x.isShaderMaterial||x.isNodeMaterial)&&$.releaseShaderCache(x))}this.renderBufferDirect=function(x,D,W,G,H,le){D===null&&(D=rn);const ye=H.isMesh&&H.matrixWorld.determinantAffine()<0,ce=cd(x,D,W,G,H);ae.setMaterial(G,ye);let ve=W.index,we=1;if(G.wireframe===!0){if(ve=O.getWireframeAttribute(W),ve===void 0)return;we=2}const De=W.drawRange,Ke=W.attributes.position;let be=De.start*we,qe=(De.start+De.count)*we;le!==null&&(be=Math.max(be,le.start*we),qe=Math.min(qe,(le.start+le.count)*we)),ve!==null?(be=Math.max(be,0),qe=Math.min(qe,ve.count)):Ke!=null&&(be=Math.max(be,0),qe=Math.min(qe,Ke.count));const Rt=qe-be;if(Rt<0||Rt===1/0)return;ue.setup(H,G,ce,W,ve);let dt,ht=q;if(ve!==null&&(dt=A.get(ve),ht=te,ht.setIndex(dt)),H.isMesh)G.wireframe===!0?(ae.setLineWidth(G.wireframeLinewidth*mn()),ht.setMode(I.LINES)):ht.setMode(I.TRIANGLES);else if(H.isLine){let Xt=G.linewidth;Xt===void 0&&(Xt=1),ae.setLineWidth(Xt*mn()),H.isLineSegments?ht.setMode(I.LINES):H.isLineLoop?ht.setMode(I.LINE_LOOP):ht.setMode(I.LINE_STRIP)}else H.isPoints?ht.setMode(I.POINTS):H.isSprite&&ht.setMode(I.TRIANGLES);if(H.isBatchedMesh)if(St.get("WEBGL_multi_draw"))ht.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Xt=H._multiDrawStarts,Ee=H._multiDrawCounts,Qt=H._multiDrawCount,st=ve?A.get(ve).bytesPerElement:1,Pi=Pe.get(G).currentProgram.getUniforms();for(let qt=0;qt<Qt;qt++)Pi.setValue(I,"_gl_DrawID",qt),ht.render(Xt[qt]/st,Ee[qt])}else if(H.isInstancedMesh)ht.renderInstances(be,Rt,H.count);else if(W.isInstancedBufferGeometry){const Xt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ee=Math.min(W.instanceCount,Xt);ht.renderInstances(be,Rt,Ee)}else ht.render(be,Rt)};function nc(x,D,W,G){B!==null&&x.isNodeMaterial&&B.setObject(G,x),bt===!0&&Z.setState(x,W,!1),x.transparent===!0&&x.side===Qn&&x.forceSinglePass===!1?(x.side=nn,x.needsUpdate=!0,Bs(x,D,G),x.side=Wi,x.needsUpdate=!0,Bs(x,D,G),x.side=Qn):Bs(x,D,G)}this.compile=function(x,D,W=null){W===null&&(W=x),B!==null&&B.renderStart(x,D,W),b=Y.get(W),b.init(D),S.push(b),W.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),x!==W&&x.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(b.pushLight(H),H.castShadow&&b.pushShadow(H))}),b.setupLights(),B!==null&&B.updateLights(b.state.lightsArray),fn=this.localClippingEnabled,bt=Z.init(this.clippingPlanes,fn),bt===!0&&Z.setGlobalState(this.clippingPlanes,D),B!==null&&re.render(b.state.shadowsArray,W,D);const G=new Set;return x.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const le=H.material;if(le)if(Array.isArray(le))for(let ye=0;ye<le.length;ye++){const ce=le[ye];nc(ce,W,D,H),G.add(ce)}else nc(le,W,D,H),G.add(le)}),b=S.pop(),B!==null&&B.renderEnd(),G},this.compileAsync=function(x,D,W=null){const G=this.compile(x,D,W);return new Promise(H=>{function le(){if(G.forEach(function(ye){const ve=Pe.get(ye).currentProgram;(ve===void 0||ve.isReady())&&G.delete(ye)}),G.size===0){H(x);return}setTimeout(le,10)}St.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let ba=null;function od(x){ba&&ba(x)}function ic(){Fi.stop()}function sc(){Fi.start()}const Fi=new Bh;Fi.setAnimationLoop(od),typeof self<"u"&&Fi.setContext(self),this.setAnimationLoop=function(x){ba=x,ne.setAnimationLoop(x),x===null?Fi.stop():Fi.start()},ne.addEventListener("sessionstart",ic),ne.addEventListener("sessionend",sc),this.render=function(x,D){if(D!==void 0&&D.isCamera!==!0){rt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;B!==null&&B.renderStart(x,D);const W=ne.enabled===!0&&ne.isPresenting===!0,G=C!==null&&(J===null||W)&&C.begin(w,J);if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(D),D=ne.getCamera()),x.isScene===!0&&x.onBeforeRender(w,x,D,J),b=Y.get(x,S.length),b.init(D),b.state.textureUnits=Be.getTextureUnits(),S.push(b),Mt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?Vt.setFromArrayCamera(D):Ze.setFromProjectionMatrix(Mt,Ln,D.reversedDepth),fn=this.localClippingEnabled,bt=Z.init(this.clippingPlanes,fn),R=oe.get(x,g.length),R.init(),g.push(R),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){const ye=w.xr.getDepthSensingMesh();ye!==null&&Ra(ye,D,-1/0,w.sortObjects)}Ra(x,D,0,w.sortObjects),R.finish(),B!==null&&B.updateLights(b.state.lightsArray),w.sortObjects===!0&&R.sort(Ue,Pt),pn=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,pn&&Ae.addToRenderList(R,x),this.info.autoReset===!0&&this.info.reset(),bt===!0&&Z.beginShadows();const H=b.state.shadowsArray;if(re.render(H,x,D),bt===!0&&Z.endShadows(),(G&&C.hasRenderPass())===!1){const ye=R.opaque,ce=R.transmissive;if(b.setupLights(),D.isArrayCamera){const ve=D.cameras;if(ce.length>0)for(let we=0,De=ve.length;we<De;we++){const Ke=ve[we];ac(ye,ce,x,Ke)}pn&&Ae.render(x);for(let we=0,De=ve.length;we<De;we++){const Ke=ve[we];rc(R,x,Ke,Ke.viewport)}}else ce.length>0&&ac(ye,ce,x,D),pn&&Ae.render(x),rc(R,x,D)}J!==null&&U===0&&(Be.updateMultisampleRenderTarget(J),Be.updateRenderTargetMipmap(J)),G&&C.end(w),x.isScene===!0&&x.onAfterRender(w,x,D),ue.resetDefaultState(),X=-1,j=null,S.pop(),S.length>0?(b=S[S.length-1],Be.setTextureUnits(b.state.textureUnits),bt===!0&&Z.setGlobalState(w.clippingPlanes,b.state.camera)):b=null,g.pop(),g.length>0?R=g[g.length-1]:R=null,B!==null&&B.renderEnd()};function Ra(x,D,W,G){if(x.visible===!1)return;if(x.layers.test(D.layers)){if(x.isGroup)W=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(D);else if(x.isLight)b.pushLight(x),x.castShadow&&b.pushShadow(x);else if(x.isSprite){const ye=D.isArrayCamera?Vt:Ze;if(!x.frustumCulled||x.intersectsFrustum(ye)){G&&Wt.setFromMatrixPosition(x.matrixWorld).applyMatrix4(Mt);const ce=ee.update(x),ve=x.material;ve.visible&&R.push(x,ce,ve,W,Wt.z,null,D)}}else if(x.isMesh||x.isLine||x.isPoints){const ye=D.isArrayCamera?Vt:Ze;if(!x.frustumCulled||x.intersectsFrustum(ye)){const ce=ee.update(x),ve=x.material;if(G&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),Wt.copy(x.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),Wt.copy(ce.boundingSphere.center)),Wt.applyMatrix4(x.matrixWorld).applyMatrix4(Mt)),Array.isArray(ve)){const we=ce.groups;for(let De=0,Ke=we.length;De<Ke;De++){const be=we[De],qe=ve[be.materialIndex];qe&&qe.visible&&R.push(x,ce,qe,W,Wt.z,be,D)}}else ve.visible&&R.push(x,ce,ve,W,Wt.z,null,D)}}}const le=x.children;for(let ye=0,ce=le.length;ye<ce;ye++)Ra(le[ye],D,W,G)}function rc(x,D,W,G){const{opaque:H,transmissive:le,transparent:ye}=x;b.setupLightsView(W),bt===!0&&Z.setGlobalState(w.clippingPlanes,W),G&&ae.viewport(me.copy(G)),H.length>0&&gr(H,D,W),le.length>0&&gr(le,D,W),ye.length>0&&gr(ye,D,W),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function ac(x,D,W,G){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[G.id]===void 0){const be=St.has("EXT_color_buffer_half_float")||St.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[G.id]=new Hn(1,1,{generateMipmaps:!0,type:be?Wn:un,minFilter:As,samples:Math.max(4,At.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Je.workingColorSpace})}const le=b.state.transmissionRenderTarget[G.id],ye=G.viewport||me;le.setSize(ye.z*w.transmissionResolutionScale,ye.w*w.transmissionResolutionScale);const ce=w.getRenderTarget(),ve=w.getActiveCubeFace(),we=w.getActiveMipmapLevel();w.setRenderTarget(le),w.getClearColor(K),ge=w.getClearAlpha(),ge<1&&w.setClearColor(16777215,.5),w.clear(),pn&&Ae.render(W);const De=w.toneMapping;w.toneMapping=si;const Ke=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),b.setupLightsView(G),bt===!0&&Z.setGlobalState(w.clippingPlanes,G),gr(x,W,G),Be.updateMultisampleRenderTarget(le),Be.updateRenderTargetMipmap(le),St.has("WEBGL_multisampled_render_to_texture")===!1){let be=!1;for(let qe=0,Rt=D.length;qe<Rt;qe++){const dt=D[qe],{object:ht,geometry:Xt,material:Ee,group:Qt}=dt;if(Ee.side===Qn&&ht.layers.test(G.layers)){const st=Ee.side;Ee.side=nn,Ee.needsUpdate=!0,oc(ht,W,G,Xt,Ee,Qt),Ee.side=st,Ee.needsUpdate=!0,be=!0}}be===!0&&(Be.updateMultisampleRenderTarget(le),Be.updateRenderTargetMipmap(le))}w.setRenderTarget(ce,ve,we),w.setClearColor(K,ge),Ke!==void 0&&(G.viewport=Ke),w.toneMapping=De}function gr(x,D,W){const G=D.isScene===!0?D.overrideMaterial:null;for(let H=0,le=x.length;H<le;H++){const ye=x[H],{object:ce,geometry:ve,group:we}=ye;let De=ye.material;De.allowOverride===!0&&G!==null&&(De=G),ce.layers.test(W.layers)&&oc(ce,D,W,ve,De,we)}}function oc(x,D,W,G,H,le){B!==null&&H.isNodeMaterial&&B.setObject(x,H),x.onBeforeRender(w,D,W,G,H,le),x.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),H.onBeforeRender(w,D,W,G,x,le),H.transparent===!0&&H.side===Qn&&H.forceSinglePass===!1?(H.side=nn,H.needsUpdate=!0,w.renderBufferDirect(W,D,G,H,x,le),H.side=Wi,H.needsUpdate=!0,w.renderBufferDirect(W,D,G,H,x,le),H.side=Qn):w.renderBufferDirect(W,D,G,H,x,le),x.onAfterRender(w,D,W,G,H,le)}function lc(x){let D=0;for(const W of x)W.texture!==null&&D++;return D}function Bs(x,D,W){D.isScene!==!0&&(D=rn);const G=Pe.get(x),H=b.state.lights,le=b.state.shadowsArray,ye=H.state.version,ce=$.getParameters(x,H.state,le,D,W,b.state.lightProbeGridArray),ve=$.getProgramCacheKey(ce);let we=G.programs;G.environment=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?D.environment:null,G.fog=D.fog;const De=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap;G.envMap=T.get(x.envMap||G.environment,De),G.envMapRotation=G.environment!==null&&x.envMap===null?D.environmentRotation:x.envMapRotation,we===void 0&&(x.addEventListener("dispose",He),we=new Map,G.programs=we,G.programVariants=new Map);let Ke=we.get(ve);if(Ke!==void 0){if(G.currentProgram===Ke&&G.lightsStateVersion===ye)return uc(x,ce),Ke}else ce.uniforms=$.getUniforms(x),B!==null&&x.isNodeMaterial&&B.build(x,W,ce),x.onBeforeCompile(ce,w),Ke=$.acquireProgram(ce,ve),we.set(ve,Ke),G.uniforms=ce.uniforms;const be=G.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(be.clippingPlanes=Z.uniform),uc(x,ce),G.needsLights=hd(x),G.lightsStateVersion=ye,G.needsLights&&(be.ambientLightColor.value=H.state.ambient,be.sunLights.value=H.state.sun,be.sunLightShadows.value=H.state.sunShadow,be.directionalLights.value=H.state.directional,be.directionalLightShadows.value=H.state.directionalShadow,be.spotLights.value=H.state.spot,be.spotLightShadows.value=H.state.spotShadow,be.rectAreaLights.value=H.state.rectArea,be.ltc_1.value=H.state.rectAreaLTC1,be.ltc_2.value=H.state.rectAreaLTC2,be.pointLights.value=H.state.point,be.pointLightShadows.value=H.state.pointShadow,be.hemisphereLights.value=H.state.hemi,be.sunShadowMatrix.value=H.state.sunShadowMatrix,be.sunShadowCascade.value=H.state.sunShadowCascade,be.directionalShadowMatrix.value=H.state.directionalShadowMatrix,be.spotLightMatrix.value=H.state.spotLightMatrix,be.spotLightMap.value=H.state.spotLightMap,be.pointShadowMatrix.value=H.state.pointShadowMatrix),G.numLightProbeGrids=lc(b.state.lightProbeGridArray),G.currentProgram=Ke,G.uniformsList=null,Ke}function ld(x,D,W,G,H){const le=Pe.get(x),ye=le.currentProgram.id+","+G+","+H;let ce=le.programVariants.get(ye);return ce===void 0?(ce=Bs(x,D,W),le.programVariants.set(ye,ce)):(le.currentProgram=ce,le.uniformsList=null,le.outputColorSpace=G,le.toneMapping=H),ce}function cc(x){if(x.uniformsList===null){const D=x.currentProgram.getUniforms();x.uniformsList=ia.seqWithValue(D.seq,x.uniforms)}return x.uniformsList}function uc(x,D){const W=Pe.get(x);W.outputColorSpace=D.outputColorSpace,W.batching=D.batching,W.batchingColor=D.batchingColor,W.instancing=D.instancing,W.instancingColor=D.instancingColor,W.instancingMorph=D.instancingMorph,W.skinning=D.skinning,W.morphTargets=D.morphTargets,W.morphNormals=D.morphNormals,W.morphColors=D.morphColors,W.morphTargetsCount=D.morphTargetsCount,W.numClippingPlanes=D.numClippingPlanes,W.numIntersection=D.numClipIntersection,W.vertexAlphas=D.vertexAlphas,W.vertexTangents=D.vertexTangents,W.toneMapping=D.toneMapping}function cd(x,D,W,G,H){D.isScene!==!0&&(D=rn),Be.resetTextureUnits();const le=D.fog,ye=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?D.environment:null,ce=J===null?w.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Je.workingColorSpace,ve=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,we=T.get(G.envMap||ye,ve),De=G.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ke=!!W.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),be=!!W.morphAttributes.position,qe=!!W.morphAttributes.normal,Rt=!!W.morphAttributes.color;let dt=si;G.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(dt=w.toneMapping);const ht=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Xt=ht!==void 0?ht.length:0,Ee=Pe.get(G),Qt=b.state.lights;if(bt===!0&&(fn===!0||x!==j)){const gt=x===j&&G.id===X;Z.setState(G,x,gt)}let st=!1,Pi=!1;G.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==Qt.state.version||H.isBatchedMesh&&Ee.batching===!1||!H.isBatchedMesh&&Ee.batching===!0||H.isBatchedMesh&&Ee.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Ee.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Ee.instancing===!1||!H.isInstancedMesh&&Ee.instancing===!0||H.isSkinnedMesh&&Ee.skinning===!1||!H.isSkinnedMesh&&Ee.skinning===!0||H.isInstancedMesh&&Ee.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ee.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ee.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ee.instancingMorph===!1&&H.morphTexture!==null||Ee.envMap!==we||G.fog===!0&&Ee.fog!==le||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Z.numPlanes||Ee.numIntersection!==Z.numIntersection)||Ee.vertexAlphas!==De||Ee.vertexTangents!==Ke||Ee.morphTargets!==be||Ee.morphNormals!==qe||Ee.morphColors!==Rt||Ee.morphTargetsCount!==Xt||Ee.numLightProbeGrids!==lc(b.state.lightProbeGridArray)?st=!0:(Ee.outputColorSpace!==ce||Ee.toneMapping!==dt)&&(Pi=!0):(st=!0,Ee.__version=G.version);let qt=Ee.currentProgram;(st===!0||Pi===!0)&&(qt=Pi===!0?ld(G,D,H,ce,dt):Bs(G,D,H),B&&G.isNodeMaterial&&B.onUpdateProgram(G,qt,Ee));let _r=!1,ci=!1,Li=!1;const et=qt.getUniforms(),zt=Ee.uniforms;if(ae.useProgram(qt.program)&&(_r=!0,ci=!0,Li=!0),G.id!==X&&(X=G.id,ci=!0),_r||j!==x){ae.buffers.depth.getReversed()&&x.reversedDepth!==!0&&(x._reversedDepth=!0,x.updateProjectionMatrix()),et.setValue(I,"projectionMatrix",x.projectionMatrix),et.setValue(I,"viewMatrix",x.matrixWorldInverse);const It=et.map.cameraPosition;It!==void 0&&It.setValue(I,yn.setFromMatrixPosition(x.matrixWorld)),At.logarithmicDepthBuffer&&et.setValue(I,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&et.setValue(I,"isOrthographic",x.isOrthographicCamera===!0),j!==x&&(j=x,ci=!0,Li=!0)}if(Ee.needsLights&&(Qt.state.sunShadowMap.length>0&&et.setValue(I,"sunShadowMap",Qt.state.sunShadowMap,Be),Qt.state.directionalShadowMap.length>0&&et.setValue(I,"directionalShadowMap",Qt.state.directionalShadowMap,Be),Qt.state.spotShadowMap.length>0&&et.setValue(I,"spotShadowMap",Qt.state.spotShadowMap,Be),Qt.state.pointShadowMap.length>0&&et.setValue(I,"pointShadowMap",Qt.state.pointShadowMap,Be)),H.isSkinnedMesh){et.setOptional(I,H,"bindMatrix"),et.setOptional(I,H,"bindMatrixInverse");const gt=H.skeleton;gt&&(gt.boneTexture===null&&gt.computeBoneTexture(),et.setValue(I,"boneTexture",gt.boneTexture,Be))}H.isBatchedMesh&&(et.setOptional(I,H,"batchingTexture"),et.setValue(I,"batchingTexture",H._matricesTexture,Be),et.setOptional(I,H,"batchingIdTexture"),et.setValue(I,"batchingIdTexture",H._indirectTexture,Be),et.setOptional(I,H,"batchingColorTexture"),H._colorsTexture!==null&&et.setValue(I,"batchingColorTexture",H._colorsTexture,Be));const bn=W.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&F.update(H,W,qt),(ci||Ee.receiveShadow!==H.receiveShadow)&&(Ee.receiveShadow=H.receiveShadow,et.setValue(I,"receiveShadow",H.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&D.environment!==null&&(zt.envMapIntensity.value=D.environmentIntensity),zt.dfgLUT!==void 0&&(zt.dfgLUT.value=z1()),ci){if(et.setValue(I,"toneMappingExposure",w.toneMappingExposure),Ee.needsLights&&ud(zt,Li),le&&G.fog===!0&&se.refreshFogUniforms(zt,le),se.refreshMaterialUniforms(zt,G,_e,Ce,b.state.transmissionRenderTarget[x.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const gt=y;let It=0;for(const Bn of b.state.lightProbeGridArray)Bn.texture!==null&&(gt.textures[It]=Bn.texture,gt.min[It]=Bn.boundingBox.min,gt.max[It]=Bn.boundingBox.max,gt.resolution[It]=Bn.resolution,gt.intensity[It]=Bn.intensity,It++);for(const Bn in gt)gt[Bn].length=It;zt.probesSH.value=gt.textures,zt.probesMin.value=gt.min,zt.probesMax.value=gt.max,zt.probesResolution.value=gt.resolution,zt.probesIntensity.value=gt.intensity}ia.upload(I,cc(Ee),zt,Be)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(ia.upload(I,cc(Ee),zt,Be),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&et.setValue(I,"center",H.center),et.setValue(I,"modelViewMatrix",H.modelViewMatrix),et.setValue(I,"normalMatrix",H.normalMatrix),et.setValue(I,"modelMatrix",H.matrixWorld),G.uniformsGroups!==void 0){const gt=G.uniformsGroups;for(let It=0,Bn=gt.length;It<Bn;It++){const dc=gt[It];de.update(dc,qt),de.bind(dc,qt)}}return qt}function ud(x,D){x.ambientLightColor.needsUpdate=D,x.sunLights.needsUpdate=D,x.sunLightShadows.needsUpdate=D,x.directionalLights.needsUpdate=D,x.directionalLightShadows.needsUpdate=D,x.pointLights.needsUpdate=D,x.pointLightShadows.needsUpdate=D,x.spotLights.needsUpdate=D,x.spotLightShadows.needsUpdate=D,x.rectAreaLights.needsUpdate=D,x.hemisphereLights.needsUpdate=D}function hd(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return Q},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(x,D,W){const G=Pe.get(x);G.__autoAllocateDepthBuffer=x.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Pe.get(x.texture).__webglTexture=D,Pe.get(x.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:W,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(x,D){const W=Pe.get(x);W.__webglFramebuffer=D,W.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(x,D=0,W=0){J=x,Q=D,U=W;let G=null,H=!1,le=!1;if(x){const ce=Pe.get(x);if(ce.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(I.FRAMEBUFFER,ce.__webglFramebuffer),me.copy(x.viewport),Se.copy(x.scissor),Xe=x.scissorTest,ae.viewport(me),ae.scissor(Se),ae.setScissorTest(Xe),X=-1;return}else if(ce.__webglFramebuffer===void 0)Be.setupRenderTarget(x);else if(ce.__hasExternalTextures)Be.rebindTextures(x,Pe.get(x.texture).__webglTexture,Pe.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const De=x.depthTexture;if(ce.__boundDepthTexture!==De){if(De!==null&&Pe.has(De)&&(x.width!==De.image.width||x.height!==De.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Be.setupDepthRenderbuffer(x)}}const ve=x.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(le=!0);const we=Pe.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(we[D])?G=we[D][W]:G=we[D],H=!0):x.samples>0&&Be.useMultisampledRTT(x)===!1?G=Pe.get(x).__webglMultisampledFramebuffer:Array.isArray(we)?G=we[W]:G=we,me.copy(x.viewport),Se.copy(x.scissor),Xe=x.scissorTest}else me.copy(Fe).multiplyScalar(_e).round(),Se.copy(ot).multiplyScalar(_e).round(),Xe=vt;if(W!==0&&(G=L),ae.bindFramebuffer(I.FRAMEBUFFER,G)&&ae.drawBuffers(x,G),ae.viewport(me),ae.scissor(Se),ae.setScissorTest(Xe),H){const ce=Pe.get(x.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+D,ce.__webglTexture,W)}else if(le){const ce=D;for(let ve=0;ve<x.textures.length;ve++){const we=Pe.get(x.textures[ve]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+ve,we.__webglTexture,W,ce)}}else if(x!==null&&W!==0){const ce=Pe.get(x.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ce.__webglTexture,W)}X=-1};function hc(x){const D=Pe.get(x);return(D.__readFormat!==x.format||D.__readType!==x.type)&&(D.__readFormat=x.format,D.__readType=x.type,D.__formatReadable=At.textureFormatReadable(x.format),D.__typeReadable=At.textureTypeReadable(x.type)),D}this.readRenderTargetPixels=function(x,D,W,G,H,le,ye,ce=0){if(!(x&&x.isWebGLRenderTarget)){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Pe.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve){const we=ae.getBoundFramebuffer(I.READ_FRAMEBUFFER);ae.bindFramebuffer(I.READ_FRAMEBUFFER,ve);try{const De=x.textures[ce],Ke=De.format,be=De.type;x.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ce);const qe=hc(De);if(qe.__formatReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(qe.__typeReadable===!1){rt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=x.width-G&&W>=0&&W<=x.height-H&&I.readPixels(D,W,G,H,ie.convert(Ke),ie.convert(be),le)}finally{ae.bindFramebuffer(I.READ_FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(x,D,W,G,H,le,ye,ce=0){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Pe.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ye!==void 0&&(ve=ve[ye]),Array.isArray(ve)&&(ve=ve[0]),ve)if(D>=0&&D<=x.width-G&&W>=0&&W<=x.height-H){const we=ae.getBoundFramebuffer(I.READ_FRAMEBUFFER);ae.bindFramebuffer(I.READ_FRAMEBUFFER,ve);const De=x.textures[ce],Ke=De.format,be=De.type;x.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ce);const qe=hc(De);if(qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Rt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Rt),I.bufferData(I.PIXEL_PACK_BUFFER,le.byteLength,I.STREAM_READ),I.readPixels(D,W,G,H,ie.convert(Ke),ie.convert(be),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(I.READ_FRAMEBUFFER,we);const dt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await sp(I,dt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Rt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,le),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(Rt),I.deleteSync(dt),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(x,D=null,W=0){const G=Math.pow(2,-W),H=Math.floor(x.image.width*G),le=Math.floor(x.image.height*G),ye=D!==null?D.x:0,ce=D!==null?D.y:0;Be.setTexture2D(x,0),ae.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,W,0,0,ye,ce,H,le),ae.unbindTexture()},this.copyTextureToTexture=function(x,D,W=null,G=null,H=0,le=0){let ye,ce,ve,we,De,Ke,be,qe,Rt;const dt=x.isCompressedTexture?x.mipmaps[le]:x.image;if(W!==null)ye=W.max.x-W.min.x,ce=W.max.y-W.min.y,ve=W.isBox3?W.max.z-W.min.z:1,we=W.min.x,De=W.min.y,Ke=W.isBox3?W.min.z:0;else{const et=Math.pow(2,-H);ye=Math.floor(x.width*et),ce=Math.floor(x.height*et),x.isDataArrayTexture?ve=dt.depth:x.isData3DTexture?ve=Math.floor(dt.depth*et):ve=1,we=0,De=0,Ke=0}G!==null?(be=G.x,qe=G.y,Rt=G.z):(be=0,qe=0,Rt=0);const ht=ie.convert(D.format),Xt=ie.convert(D.type);let Ee;D.isData3DTexture?(Be.setTexture3D(D,0),Ee=I.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Be.setTexture2DArray(D,0),Ee=I.TEXTURE_2D_ARRAY):(Be.setTexture2D(D,0),Ee=I.TEXTURE_2D),ae.activeTexture(I.TEXTURE0),ae.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,D.flipY),ae.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ae.pixelStorei(I.UNPACK_ALIGNMENT,D.unpackAlignment);const Qt=ae.getParameter(I.UNPACK_ROW_LENGTH),st=ae.getParameter(I.UNPACK_IMAGE_HEIGHT),Pi=ae.getParameter(I.UNPACK_SKIP_PIXELS),qt=ae.getParameter(I.UNPACK_SKIP_ROWS),_r=ae.getParameter(I.UNPACK_SKIP_IMAGES);ae.pixelStorei(I.UNPACK_ROW_LENGTH,dt.width),ae.pixelStorei(I.UNPACK_IMAGE_HEIGHT,dt.height),ae.pixelStorei(I.UNPACK_SKIP_PIXELS,we),ae.pixelStorei(I.UNPACK_SKIP_ROWS,De),ae.pixelStorei(I.UNPACK_SKIP_IMAGES,Ke);const ci=x.isDataArrayTexture||x.isData3DTexture,Li=D.isDataArrayTexture||D.isData3DTexture;if(x.isDepthTexture){const et=Pe.get(x),zt=Pe.get(D),bn=Pe.get(et.__renderTarget),gt=Pe.get(zt.__renderTarget);ae.bindFramebuffer(I.READ_FRAMEBUFFER,bn.__webglFramebuffer),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let It=0;It<ve;It++)ci&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Pe.get(x).__webglTexture,H,Ke+It),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Pe.get(D).__webglTexture,le,Rt+It)),I.blitFramebuffer(we,De,we+ye,De+ce,be,qe,be+ye,qe+ce,I.DEPTH_BUFFER_BIT,I.NEAREST);ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(H!==0||x.isRenderTargetTexture||Pe.has(x)){const et=Pe.get(x),zt=Pe.get(D);ae.bindFramebuffer(I.READ_FRAMEBUFFER,N),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,k);for(let bn=0;bn<ve;bn++)ci?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,et.__webglTexture,H,Ke+bn):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,et.__webglTexture,H),Li?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,zt.__webglTexture,le,Rt+bn):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,zt.__webglTexture,le),H!==0?I.blitFramebuffer(we,De,we+ye,De+ce,be,qe,be+ye,qe+ce,I.COLOR_BUFFER_BIT,I.NEAREST):Li?I.copyTexSubImage3D(Ee,le,be,qe,Rt+bn,we,De,ye,ce):I.copyTexSubImage2D(Ee,le,be,qe,we,De,ye,ce);ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Li?x.isDataTexture||x.isData3DTexture?I.texSubImage3D(Ee,le,be,qe,Rt,ye,ce,ve,ht,Xt,dt.data):D.isCompressedArrayTexture?I.compressedTexSubImage3D(Ee,le,be,qe,Rt,dt.width,dt.height,ve,ht,dt.data):I.texSubImage3D(Ee,le,be,qe,Rt,ye,ce,ve,ht,Xt,dt):x.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,le,be,qe,ye,ce,ht,Xt,dt.data):x.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,le,be,qe,dt.width,dt.height,ht,dt.data):I.texSubImage2D(I.TEXTURE_2D,le,be,qe,ye,ce,ht,Xt,dt);ae.pixelStorei(I.UNPACK_ROW_LENGTH,Qt),ae.pixelStorei(I.UNPACK_IMAGE_HEIGHT,st),ae.pixelStorei(I.UNPACK_SKIP_PIXELS,Pi),ae.pixelStorei(I.UNPACK_SKIP_ROWS,qt),ae.pixelStorei(I.UNPACK_SKIP_IMAGES,_r),le===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&I.generateMipmap(Ee),ae.unbindTexture()},this.initRenderTarget=function(x){Pe.get(x).__webglFramebuffer===void 0&&Be.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?Be.setTextureCube(x,0):x.isData3DTexture?Be.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?Be.setTexture2DArray(x,0):Be.setTexture2D(x,0),ae.unbindTexture()},this.resetState=function(){Q=0,U=0,J=null,ae.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(e),t.unpackColorSpace=Je._getUnpackColorSpace()}}const Jn=Math.PI/180,nr=2*Math.PI,en=3676711,lt=16774102,Fn=16757538,Ru=["red","green","blue","amber","purple"],Xr=260,Tu=96,cl={red:new Oe(at.red.main),green:new Oe(at.green.main),blue:new Oe(at.blue.main),amber:new Oe(at.amber.main),purple:new Oe(at.purple.main)};for(const n of Object.values(cl))n.convertLinearToSRGB();function V1(){return new Ci({lights:!0,uniforms:Ch.clone(pe.lights),vertexShader:`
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
      }`})}function W1(){const n=[],e=[],t=[],i=new z,s=new z;function r(o,l,u){i.subVectors(n[l],n[o]),s.subVectors(n[u],n[o]),i.cross(s).dot(n[o])>0?t.push(o,l,u):t.push(o,u,l)}function a(o,l,u,h){r(o,l,u),r(u,l,h)}for(let o=0;o<8;o++){const l=new z(o&1?1:-1,o&2?1:-1,o&4?1:-1);for(let u=0;u<3;u++){const h=new z().setComponent(u,l.getComponent(u));n.push(l.clone().multiplyScalar(.37).addScaledVector(h,.095)),e.push(h.x,h.y,h.z)}r(o*3,o*3+1,o*3+2)}for(let o=0;o<3;o++){const l=(o+1)%3,u=(o+2)%3;for(let h=0;h<8;h++){if(!(h&1<<o)){const d=h|1<<o;a(h*3+l,h*3+u,d*3+l,d*3+u)}if(!(h&(1<<l|1<<u))){const d=h*3+o,f=d+3*(1<<l),m=3*(1<<u);a(d,f,d+m,f+m)}}}const c=new xn;return c.setAttribute("position",new Et(n.flatMap(o=>o.toArray()),3)),c.setAttribute("normal",new Et(e,3)),c.setIndex(t),c}function wu(n){const e=document.createElement("canvas");e.width=e.height=n?128:512;const t=e.getContext("2d");t.scale(e.width/512,e.height/512),t.translate(256,256);const i=t.createRadialGradient(0,0,0,0,0,256);if(n)i.addColorStop(0,"#75331599"),i.addColorStop(.77,"#A1502180"),i.addColorStop(1,"#AF672700");else{t.fillStyle="#FFCB87",t.fillRect(-256,-256,512,512);for(let r=0;r<54;r++){const a=-253+9.5*r;t.lineWidth=r%6?1.8:3,t.strokeStyle=r%3?"#BE672437":"#FFF2B68C",t.beginPath(),t.moveTo(-256,a),t.bezierCurveTo(-80,a+12*Math.sin(r*.8),57,a-9,256,a),t.stroke(),r%5===0&&(t.beginPath(),t.ellipse(Math.sin(r)*156,a+4,23,2.8,0,0,nr),t.stroke())}for(const[r,a,c]of[[245,22,"#DF8B46"],[245,16,"#FFDB91"],[237,4,"#FFF3C5"],[230,4,"#B96A36"],[221,3,"#FFF6C8"],[199,2,"#D79154"]])t.beginPath(),t.arc(0,0,r,0,nr),t.strokeStyle=c,t.lineWidth=a,t.stroke();for(let r=0;r<36;r++)t.rotate(nr/36),t.fillStyle=r%3?"#D18748":"#FFF1C3",t.fillRect(-2,205,4,r%3?7:12);i.addColorStop(0,"#7A34179C"),i.addColorStop(.54,"#84360D60"),i.addColorStop(.83,"#A5541800")}t.fillStyle=i,t.fillRect(-256,-256,512,512);const s=new Bp(e);return s.colorSpace=ln,s}function X1(){const n=new zi,e=new Dl(1,96).rotateX(-Math.PI/2);n.add(new jt(e,new fs({map:wu(!1)})));function t(o,l,u,h,d){const f=new jt(new Bl(o,l,h,96,1,!0),new Fh({color:d,roughness:.62}));f.position.y=u-h/2,n.add(f)}t(1,1.005,0,.035,16760179),t(1.005,.995,-.035,.072,14515e3),t(.995,.96,-.107,.032,10768935);const i=new zi,s=new jt(e,new fs({map:wu(!0),transparent:!0,depthWrite:!1}));s.position.set(-.025,-.14,-.015),s.scale.setScalar(1.1),i.add(n,s);function r(o,l,u,h){const d=new jt(new Il(o,l,64,1,-142*Jn,104*Jn),new fs({color:u}));return d.rotation.x=-Math.PI/2,d.position.y=h,i.add(d),d}r(.887,1.024,16158999,.006),r(.9,1.012,16766262,.01);const a=r(.927,.99,16776928,.014);a.material.transparent=!0;const c=new Sa(1,12,8);for(const o of[-52,0,52]){const l=new jt(c,new fs({color:16776939}));l.position.set(.96*Math.sin(o*Jn),.021,.96*Math.cos(o*Jn)),l.scale.set(.037,.033,.037),i.add(l)}return{base:i,wood:n,light:a}}function fo(n,e,t){const i=new Eh(n,e,t);return i.frustumCulled=!1,i.instanceMatrix.setUsage(Tc),i.setColorAt(0,new Oe),i.instanceColor.setUsage(Tc),i.count=0,i}function po(n,e){n.count=e,n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0}class q1{constructor(){V(this,"position",new z);V(this,"velocity",new z);V(this,"spin",new z);V(this,"tint",new Oe);V(this,"age",0);V(this,"life",0);V(this,"size",0)}}function sa(n){n(0,-.08,.48,.23,.186,.09,en),n(0,-.157,.55,.139,.086,.04,16737671)}function ul(n,e){for(let t=0;t<5;t++){const i=t*nr/5;n(-.21*Math.sin(i),.21*Math.cos(i),e*.48,.132,.227,.092,16756672,i)}n(0,0,e*.55,.154,.154,.095,Fn)}function Y1(n,e,t){const{gx:i,gy:s,gz:r}=e,a=Math.abs(i),c=Math.abs(r),o=Math.sign(r);switch(n){case"cupcake":case"sundae":case"icecream":case"cake":{const l=n==="cupcake"?3:n==="sundae"?4:n==="icecream"?6:2;n!=="cake"&&i===0&&s===l-1&&r===2&&sa(t),s===l&&(c===2||a===2&&c===1)&&n!=="cake"&&(t(0,.27,o*.47,.4,.145,.078,lt),t(.15*o,.13,o*.48,.125,a%2?.16:.26,.076,lt)),n==="cake"&&s===l&&(c===3||a>0&&c===2)&&t(0,-.27,o*.47,.36,.14,.11,lt),n==="icecream"&&s===2&&c===1&&(t(0,0,o*.47,.056,.47,.034,16768392,.79),t(0,0,o*.47,.056,.47,.034,16768392,-.79));break}case"corgi":i===0&&s===7&&(t(0,0,.49,.347,.36,.1,lt),t(0,0,.54,.244,.279,.15,15281236),t(-.067,.095,.68,.077,.055,.036,16777215)),s===5&&a===1&&r===2&&t(0,-.24,.48,.27,.098,.074,lt,i*.19);break;case"pineapple":case"mushroom":s===1&&r===3&&(t(0,0,.47,.374,.425,.081,10438441),t(0,0,.534,.289,.352,.061,16363334),t(.17,-.06,.599,.072,.072,.04,lt)),n==="mushroom"&&s===4&&a===2&&r===-2&&t(0,0,-.47,.32,.32,.1,lt),n==="pineapple"&&s===3&&a===1&&c===2&&t(0,0,o*.48,.065,.335,.039,lt,i*.7);break;case"penguin":s===7&&!i&&!r&&t(0,.51,0,.32,.32,.32,lt),(s===2||s===3)&&i===0&&r===2&&t(0,0,.49,.14,.14,.07,en),e.part==="ear"&&r===0&&t(0,0,.47,.32,.34,.1,16761274);break;case"teapot":r===-3&&s===3&&ul(t,-1),i===-6&&s===5&&!r&&t(0,.47,0,.29,.04,.4,en);break;case"duck":s===0&&a===2&&c===2&&(t(0,.5,0,.29,.29,.29,13302527),t(.3,.51,.16,.147,.143,.15,lt));break;case"owl":if(s===7&&a===3&&t(0,0,.48,.136,.357,.073,16764326,-.55*Math.sign(i)),s===2&&a<2&&c===2)for(const l of[-1,1])t(.15*l,0,o*.47,.089,.24,.053,lt,-.85*l);break;case"boba":s===4&&i===0&&r===2&&sa(t),s<=2&&(c===2||a===1&&c===1&&s<2)&&(t(0,0,o*.48,.308,.31,.142,4661563),t(-.09,.105,o*.6,.076,.066,.038,16768456)),s===12&&t(0,.47,0,.3,.034,.3,en);break;case"fox":if(s===7&&!i&&r===3&&t(0,0,.49,.17,.36,.09,lt),s===4&&r===2){for(const l of[-1,1])t(l*.29,0,.5,.245,.29,.093,11953151,l*.46);t(0,0,.61,.138,.145,.1,Fn)}break;case"cactus":if(s===9&&(r===1||i===5)&&ul(t,1),s===6&&r===2&&sa(t),a===5&&c===1&&s%2===0)for(const l of[-1,1])t(.1*l,0,o*.48,.057,.218,.04,lt,-.49*l);break;case"train":if(s===0&&(r===-3||r===0||r===3)){const l=Math.sign(i);t(l*.48,0,0,.145,.445,.445,en),t(l*.605,0,0,.076,.264,.264,Fn),t(l*.677,0,0,.029,.106,.106,lt)}s===1&&a===2&&r===4&&t(0,0,.48,.287,.287,.17,Fn);break;case"carousel":if(s===5&&c===3&&(t(0,-.25,o*.48,.34,.178,.086,lt),t(0,.15,o*.48,.113,.113,.094,16773523)),s===3&&a===2&&c===2){t(0,-.04,o*.5,.42,.212,.128,lt),t(o*.275,.159,o*.5,.155,.275,.125,lt,-o*.28),t(o*.34,.253,o*.52,.212,.12,.12,lt),t(o*.33,.295,o*.64,.05,.05,.037,en);for(const l of[-1,1])t(l*.23,-.26,o*.496,.072,.19,.07,lt,l*.35)}break;case"dino":s===5&&a===1&&r===5&&t(0,-.3,.49,.128,.204,.07,lt),(s===2||s===3)&&a===3&&!r&&t(.48*Math.sign(i),0,0,.08,.24,.27,11922786);break;case"rocket":s===6&&r===-2&&!i&&(t(0,0,-.48,.427,.427,.112,Fn),t(0,0,-.56,.305,.305,.107,2196684)),s===3&&a===4&&(t(0,0,.47,.29,.128,.06,lt,-Math.sign(i)*.65),t(0,0,-.47,.29,.128,.06,lt,-Math.sign(i)*.65)),s===11&&t(0,.48,0,.216,.29,.216,16726347);break;case"castle":s===4&&a===3&&c===3&&(t(0,0,o*.48,.234,.39,.067,en),t(0,0,o*.529,.166,.306,.053,16770937),t(Math.sign(i)*.48,0,0,.057,.313,.166,Fn)),s===1&&r===4&&t(0,0,.49,.14,.14,.087,a?Fn:en),s===6&&a===3&&t(0,.482,0,.197,.255,.197,Fn);break;case"luckycat":if(s===6&&r===5){t(0,-.123,.48,.25,.19,.087,16548243);for(const l of[-1,1])t(l*.165,.19,.479,.095,.127,.07,16749209,-l*.34)}if(s===5&&a===2&&r===2)for(const l of[-1,1])t(0,l*.12,.48,.325,.047,.04,en,l*i*.13);break}}class Z1{constructor(){V(this,"canvas",document.getElementById("voxel-3d-canvas"));V(this,"scene",new xp);V(this,"camera",new Pn(25,1,.1,120));V(this,"table",X1());V(this,"sculpture",new zi);V(this,"candy",V1());V(this,"cube",W1());V(this,"blocks",fo(this.cube,this.candy,520));V(this,"debris",fo(this.cube,this.candy,Xr));V(this,"caps",fo(new Sa(1,12,8),new Fh({roughness:.3,metalness:.04}),Tu));V(this,"ornaments",Array.from({length:Tu},()=>({host:0,matrix:new ut,color:new Oe})));V(this,"ornamentCount",0);V(this,"profile",new Map);V(this,"pool",Array.from({length:Xr},()=>new q1));V(this,"matrix",new ut);V(this,"rotation",new Ki);V(this,"angles",new li);V(this,"vector",new z);V(this,"scale",new z);V(this,"tint",new Oe);V(this,"index",new Map);V(this,"masks",new Uint8Array(520));V(this,"renderer");V(this,"lost",!1);V(this,"disposed",!1);V(this,"grid");V(this,"next",0);V(this,"remaining",-1);V(this,"pitch",24*Jn);V(this,"pitchTarget",this.pitch);V(this,"radius",0);V(this,"widePortrait",!1);V(this,"floor",0);V(this,"impulse",0);V(this,"frameDirty",!0);V(this,"frameWidth",0);V(this,"frameHeight",0);V(this,"frameFooter",0);V(this,"lowPower",!1);V(this,"slowTime",0);V(this,"stillTime",0);V(this,"onLost",e=>{e.preventDefault(),this.lost=!0});V(this,"onRestored",()=>{this.lost=!1,this.remaining=-1,this.frameDirty=!0});const e=new zp(16775920,15978408,1.15),t=new iu(16775403,1.25);t.position.set(6,12,10);const i=new iu(14677247,.45);i.position.set(-8,6,-6),this.scene.add(e,t,i,this.table.base,this.sculpture,this.debris),this.sculpture.add(this.blocks,this.caps);const s={alpha:!0,antialias:!0,preserveDrawingBuffer:!1,desynchronized:!0};try{const r=this.canvas.getContext("webgl2",s);r&&(this.renderer=new H1({canvas:this.canvas,context:r,...s}))}catch{}this.canvas.addEventListener("webglcontextlost",this.onLost),this.canvas.addEventListener("webglcontextrestored",this.onRestored)}isWebGLActive(){return!!this.renderer&&!this.lost}dispose(){if(this.disposed)return;this.disposed=!0,this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onRestored);const e=new Set;this.scene.traverse(t=>{t instanceof jt&&(t instanceof Eh&&t.dispose(),e.add(t.geometry),t.material instanceof fs&&t.material.map?.dispose(),t.material.dispose())});for(const t of e)t.dispose();this.scene.clear(),this.renderer?.dispose(),this.renderer=void 0,this.index.clear(),this.profile.clear()}include(e,t){this.profile.set(e,Math.max(this.profile.get(e)??0,t))}reset(e,t){this.grid=new ml(e.golemVoxels,e.bounds3d),this.index.clear(),this.profile.clear(),this.ornamentCount=0;let i=0,s=0;const r=e.bounds3d.maxY-e.bounds3d.minY+1;this.floor=e.bounds3d.minY-.465;for(let c=0;c<e.golemVoxels.length;c++){const o=e.golemVoxels[c];this.index.set(o.id,o);const l=this.extent(o);o.gy===e.bounds3d.minY&&(i=Math.max(i,l)),s=Math.max(s,l),this.include(o.gy+.5,l),this.include(o.gy-.5,l),this.decorate(e,o,c)}this.widePortrait=t&&s>=4.5,this.radius=Math.max(i*1.1,s*.8,Math.min(s*1.08,r*.48)),this.include(this.floor+.055*this.radius,this.radius*1.03),this.include(this.floor-.14*this.radius,this.radius*1.13),this.table.base.scale.setScalar(this.radius),this.table.base.position.y=this.floor,this.sculpture.position.y=this.floor;const a=e.sculptureTheme==="train"||e.sculptureTheme==="castle"||e.sculptureTheme==="teapot";this.pitchTarget=this.pitch=(a?25:19)*Jn,this.impulse=this.next=0,this.remaining=-1,this.debris.count=0;for(const c of this.pool)c.life=0;this.stillTime=0,this.frameDirty=!0}resize(e,t){const i=Math.min(window.devicePixelRatio||1,1.5),s=t&&this.lowPower?Math.min(i,Math.max(.75,400/Math.max(e.w,e.h))):i,r=Math.max(1,Math.round(e.w*s)),a=Math.max(1,Math.round(e.h*s));(this.canvas.width!==r||this.canvas.height!==a)&&this.renderer?.setSize(r,a,!1)}extent(e){return Math.hypot(Math.abs(e.gx-this.grid.cx)+.5,Math.abs(e.gz-this.grid.cz)+.5)}adjustPitch(e){this.pitchTarget=Math.max(15*Jn,Math.min(38*Jn,this.pitchTarget+e))}frame(e,t,i){const s=e.bounds3d.maxY-e.bounds3d.minY+1,r=this.floor+s/2,a=Math.max(s*3.5,this.radius*6),c=Math.sin(this.pitch),o=Math.cos(this.pitch);let l=0,u=-1/0,h=1/0;for(const[_,M]of this.profile){const E=_-r,y=a-c*E,R=y-o*M,b=y+o*M,g=(o*E-c*M)/R,S=(o*E+c*M)/b;l=Math.max(l,M/Math.sqrt(R*b)),u=Math.max(u,g,S),h=Math.min(h,g,S)}const d=t.h-i,f=Math.min(t.w*.474/l,d*.968/(u-h)),m=this.widePortrait?f*.91:f,v=this.widePortrait?d*.04:0,p=this.camera;p.position.set(0,r+c*a,o*a),p.lookAt(0,r,0),p.aspect=t.w/t.h,p.fov=2*Math.atan(t.h/(2*m))/Jn,p.updateProjectionMatrix(),p.projectionMatrix.elements[9]=((u+h)*m+v-i)/t.h,p.projectionMatrixInverse.copy(p.projectionMatrix).invert(),p.updateMatrixWorld(),this.frameWidth=t.w,this.frameHeight=t.h,this.frameFooter=i,this.frameDirty=!1}world(e,t,i){return this.vector.set(e-this.grid.cx,t-this.floor,i-this.grid.cz).applyMatrix4(this.sculpture.matrixWorld)}projectVoxelToScreen(e,t,i,s){const r=this.world(e,t,i).project(this.camera);return{x:s.x+(1+r.x)*s.w/2,y:s.y+(1-r.y)*s.h/2}}projectById(e,t){const{gx:i,gy:s,gz:r}=this.index.get(e);return this.projectVoxelToScreen(i,s,r,t)}decorate(e,t,i){const s=(a,c,o,l,u,h,d,f=0)=>{const m=this.ornaments[this.ornamentCount++];m.host=i,this.vector.set(t.gx-this.grid.cx+a,t.gy-this.floor+c,t.gz-this.grid.cz+o),this.rotation.setFromEuler(this.angles.set(0,0,f)),m.matrix.compose(this.vector,this.rotation,this.scale.set(l,u,h)),m.color.setHex(d).multiplyScalar(1.85);const v=Math.cos(f),p=Math.sin(f),_=Math.hypot(l*v,u*p),M=Math.hypot(l*p,u*v),E=Math.hypot(Math.abs(this.vector.x)+_,Math.abs(this.vector.z)+h);this.include(t.gy+c-M,E),this.include(t.gy+c+M,E)},r=e.sculptureTheme;switch(t.accent){case"eye":r==="owl"&&s(0,0,.455,.49,.5,.09,Fn),s(0,0,.48,.406,.458,.12,lt),s(0,0,.54,.34,.4,.22,en),s(-.1,.16,.74,.108,.116,.056,16777215),s(.125,-.07,.745,.05,.055,.035,16774343);break;case"nose":if(r==="dino"){for(const a of[-1,1])s(a*.21,.16,.49,.09,.12,.06,en,a*.3);sa(s);break}for(const a of[-1,1])s(a*.23,-.03,.465,.37,.28,.15,lt),s(a*.13,-.1,.61,.16,.052,.032,en,a*.27);s(0,-.235,.57,.134,.15,.057,16737415),s(0,.11,.635,.247,.165,.16,en),s(-.07,.19,.767,.069,.04,.03,16772060);break;case"cheek":s(0,.08,.5,.36,.19,.09,16746390),s(-.12,.14,.58,.09,.04,.02,16766645);break;case"cherry":r==="luckycat"?(s(0,0,.52,.46,.46,.31,16760084),s(0,.16,.76,.4,.065,.057,16770685),s(0,-.07,.81,.28,.045,.036,10048291),s(0,-.16,.8,.075,.1,.055,10048291)):(s(0,.66,0,.45,.4,.43,16717637),s(-.14,.86,.34,.1,.072,.053,16775395),s(.09,1.22,0,.045,.33,.045,7616288,-.4),s(-.13,1.3,0,.32,.13,.13,5360949,-.36));break;case"flame":s(0,.57,0,.044,.18,.044,en),s(0,1,0,.306,.51,.3,16741648,-.19),s(-.03,.98,.19,.17,.32,.16,16772697,.16);break;case"sprinkle":if(r==="pineapple"||r==="train"||r==="rocket")s(0,0,.48,.446,.446,.1,r==="pineapple"?lt:Fn),s(0,0,.52,.336,.336,.14,r==="train"?16774808:2196684),s(-.11,.12,.648,.12,.065,.033,16777215,.72),s(.14,-.08,.646,.058,.052,.029,lt);else if(r==="teapot")ul(s,1);else if(r==="mushroom")s(0,.04,.47,.345,.346,.105,lt);else{const a=Math.sign(t.gx);s(-a*.13,.09,.487,.096,.265,.085,lt,a*.7),s(a*.18,-.12,.487,.087,.215,.08,16749740,-a*.58)}break;case"bill":{const a=r==="owl"?.34:.51;s(0,-.1,.5,a*.86,.185,.18,13982220),s(0,.075,.52,a,.21,.24,Fn),s(-.12,.17,.72,.087,.037,.035,lt);break}default:t.part==="ear"&&t.gy===e.bounds3d.maxY&&t.gz>=0&&r!=="owl"&&s(0,-.03,.48,.285,.35,.074,16751257,-Math.sign(t.gx)*.3)}Y1(r,t,s)}updateModel(e){const t=e.golemVoxels,i=this.remaining!==e.remainingVoxels,s=Yr(e.turntableAngle);let r=0;const a=this.camera.position,c=a.z*s.x+this.grid.cx,o=a.z*s.z+this.grid.cz;for(let l=t.length-1;l>=0;l--){const u=t[l];if(!u.alive)continue;if(i){let R=Wu;for(let b=0;b<5;b++)t[this.grid.neighbors[l*6+b]]?.alive&&(R&=~(1<<b));this.masks[l]=R&&this.grid.hasOpening(u,R,t)?R:0}const h=this.grid.neighbors,d=c>=u.gx?2:3,f=a.y>=u.gy?4:5,m=o>=u.gz?0:1,v=h[l*6+d],p=h[l*6+f],_=h[l*6+m];if(t[v]?.alive&&t[p]?.alive&&t[_]?.alive){const R=h[v*6+f];if(t[R]?.alive&&t[h[v*6+m]]?.alive&&t[h[p*6+m]]?.alive&&t[h[R*6+m]]?.alive)continue}this.blocks.setMatrixAt(r,this.matrix.makeTranslation(u.gx-this.grid.cx,u.gy-this.floor,u.gz-this.grid.cz));const M=this.masks[l],y=M&&this.grid.isFrontFacing(u,M,s,t)?1.08:M?1:.86;this.blocks.setColorAt(r++,this.tint.copy(cl[u.color]).multiplyScalar(y))}if(po(this.blocks,r),i){let l=0;for(let u=0;u<this.ornamentCount;u++){const h=this.ornaments[u];t[h.host].alive&&(this.caps.setMatrixAt(l,h.matrix),this.caps.setColorAt(l++,h.color))}po(this.caps,l),this.remaining=e.remainingVoxels}}launch(e,t,i,s,r,a){const c=this.pool[this.next];this.next=(this.next+1)%Xr,c.age=0,c.life=a?1.3:.55+Math.random()*.2,c.size=.42+Math.random()*.26,c.tint.copy(cl[s]),c.position.set(e,t,i);const o=2.5+Math.random()*3.4;c.velocity.set(Math.sin(r)*o,(a?10:1.4)+Math.random()*3,Math.cos(r)*o),c.spin.set(Math.random()*22-11,Math.random()*22-11,Math.random()*22-11)}fragments(e){let t=0;for(let i=0;i<Xr;i++){const s=this.pool[i];if(s.age>=s.life||(s.age+=e,s.age>=s.life))continue;const r=s.position,a=s.velocity;r.addScaledVector(a,e),r.y-=11*e*e,a.y-=22*e;const c=Math.min(1,(1-s.age/s.life)*2.4),o=s.size*c*c*(3-2*c),l=this.floor+o*.46;r.y<l&&a.y<0&&r.x*r.x+r.z*r.z<this.radius*this.radius&&(r.y=l,a.y*=-.54),this.angles.set(s.spin.x*s.age,s.spin.y*s.age,s.spin.z*s.age),this.rotation.setFromEuler(this.angles),this.debris.setMatrixAt(t,this.matrix.compose(r,this.rotation,this.scale.setScalar(o))),this.debris.setColorAt(t++,s.tint)}(t||this.debris.count)&&po(this.debris,t)}update(e,t,i,s,r,a){if(this.disposed||s.w<=0||s.h<=r)return;t=Math.min(t,.05),(this.frameWidth!==s.w||this.frameHeight!==s.h||this.frameFooter!==r)&&(this.frameDirty=!0),this.pitch!==this.pitchTarget&&(this.pitch+=(this.pitchTarget-this.pitch)*(1-Math.exp(-t*19)),Math.abs(this.pitchTarget-this.pitch)<1e-4&&(this.pitch=this.pitchTarget),this.frameDirty=!0);const c=this.frameDirty||this.remaining!==e.remainingVoxels||this.sculpture.rotation.y!==e.turntableAngle;this.slowTime=Math.max(0,this.slowTime+(t>.036?t:-t)),this.slowTime>.5&&(this.lowPower=!0),this.stillTime=c||this.debris.count?0:this.stillTime+t,this.resize(s,this.stillTime<.16),c&&(this.frameDirty&&this.frame(e,s,r),this.updateModel(e)),this.table.wood.rotation.y=this.sculpture.rotation.y=e.turntableAngle,this.table.light.material.opacity=.74+.26*Math.sin(4.5*a),this.impulse*=Math.exp(-t*20);for(const l of i)l.type==="voxel_shatter"&&(this.impulse=Math.min(1,this.impulse+.72));const o=this.impulse*.012;this.sculpture.scale.set(1+o,1-o*1.5,1+o),this.sculpture.rotation.z=Math.sin(a*43)*o,this.sculpture.updateMatrixWorld();for(const l of i)if(l.type==="voxel_shatter"){const{x:u,y:h,z:d}=this.world(l.gx,l.gy,l.gz),f=Math.atan2(u,d);this.launch(u,h,d,l.color,f-Math.random()*1.35,!1),this.launch(u,h,d,l.color,f+Math.random()*1.35,!1)}else if(l.type==="level_won")for(let u=0;u<84;u++){const h=u*nr/84;this.launch(Math.sin(h)*this.radius*.46,this.floor+.8,Math.cos(h)*this.radius*.46,Ru[u%Ru.length],h,!0)}this.fragments(t)}draw(e,t,i){if(this.disposed||i.w<=0||i.h<=0)return;if(this.renderer&&!this.lost){this.renderer.render(this.scene,this.camera),e.drawImage(this.canvas,i.x,i.y,i.w,i.h);return}const s=t.golemVoxels.filter(r=>r.alive).map(r=>{const a=this.projectVoxelToScreen(r.gx,r.gy,r.gz,i),c=-this.world(r.gx,r.gy,r.gz).applyMatrix4(this.camera.matrixWorldInverse).z,o=i.h*this.camera.projectionMatrix.elements[5]*.48/c;return{...a,size:o,depth:c,color:at[r.color]}});for(const{x:r,y:a,size:c,color:o}of s.sort((l,u)=>u.depth-l.depth))e.fillStyle=o.main,e.strokeStyle=o.deep,e.lineWidth=1.5,e.beginPath(),e.roundRect(r-c/2,a-c/2,c,c,c*.15),e.fill(),e.stroke()}}const Gi=400,Ws=24,us=32,xi=Math.PI*2,K1=.19,Q1=.84,Cu=["red","green","blue","amber","purple"],Fu=Array.from({length:233},(n,e)=>"+"+e),$1={...at.blue,main:"#BEEFFF",light:"#F5FFFF",dark:"#66BCE5",deep:"#377EA7"};class Ol{constructor(){V(this,"age",0);V(this,"life",0);V(this,"x",0);V(this,"y",0);V(this,"color",at.red)}start(e,t,i,s){this.x=e,this.y=t,this.color=i,this.life=s,this.age=0}}class J1 extends Ol{constructor(){super(...arguments);V(this,"kind","juice");V(this,"originX",0);V(this,"originY",0);V(this,"vx",0);V(this,"vy",0);V(this,"bendX",0);V(this,"bendY",0);V(this,"drag",0);V(this,"gravity",0);V(this,"angle",0);V(this,"spin",0);V(this,"size",0)}}class j1 extends Ol{constructor(){super(...arguments);V(this,"toX",0);V(this,"toY",0)}}class ev extends Ol{constructor(){super(...arguments);V(this,"text","");V(this,"tilt",0);V(this,"ammo",0);V(this,"slotX",0);V(this,"slotY",0)}}class tv{constructor(){V(this,"particles",Array.from({length:Gi},()=>new J1));V(this,"beams",Array.from({length:Ws},()=>new j1));V(this,"popups",Array.from({length:us},()=>new ev));V(this,"nextParticle",0);V(this,"nextBeam",0);V(this,"nextPopup",0)}spawn(e,t,i,s,r){const a=this.particles[this.nextParticle];return this.nextParticle=(this.nextParticle+1)%Gi,a.start(t,i,s,r),a.kind=e,a.originX=t,a.originY=i,a.angle=Math.random()*xi,a}emitSandStream(e,t,i,s,r,a=36){const c=i-e,o=s-t,l=Math.hypot(c,o)||1,u=Math.min(Gi,Math.floor(a));for(let h=0;h<u;h++){const d=h%3===1,f=this.spawn(d?"foam":"juice",e+Math.random()*12-6,t+Math.random()*12-6,at[r],.17+Math.random()*.04);f.age=-.11*h/u,f.vx=i-f.x,f.vy=s-f.y;const m=(Math.min(40,l*.25)+Math.random()*14-7)/l;f.bendX=-o*m,f.bendY=c*m,f.size=d?1.25+Math.random()*1.6:2+Math.random()*3.5}}emitBlockSpawn(e,t,i){const s=at[i];this.spawn("puff",e,t,s,.28).size=39;for(let r=0;r<12;r++){const a=(r+Math.random()*.55)*xi/12,c=86+75*Math.random(),o=this.spawn(r%3?"spark":"star",e+Math.cos(a)*16,t+Math.sin(a)*11,r%2?s:at.amber,.22+.16*Math.random());o.vx=Math.cos(a)*c,o.vy=Math.sin(a)*c*.74-22,o.drag=3.8,o.gravity=96,o.spin=9,o.size=3+2*Math.random()}}emitCannonMerge(e,t,i,s){const r=at[i];let a;for(let c=0;c<us;c++){const o=this.popups[c];if(!(!o.ammo||o.age>=o.life||o.color!==r)&&(o.slotX-e)**2+(o.slotY-t)**2<=30**2){a=o;break}}a?(a.ammo+=s,a.text=Fu[a.ammo],a.age=0):(a=this.emitPopup(e,t-43,Fu[s],i),a.ammo=s,a.slotX=e,a.slotY=t);for(let c=0;c<18;c++){const o=(c+Math.random())/18*2.8-1.4,l=180+156*Math.random(),u=this.spawn(c%3?"spark":"splash",e+Math.sin(o)*8,t-16,c%4===1?at.amber:r,.29+.19*Math.random());u.vx=Math.sin(o)*l*.75,u.vy=-Math.cos(o)*l,u.drag=2.4,u.gravity=490,u.spin=12*Math.sin(o),u.size=3.5+2.8*Math.random()}}emitVoxelShatter(e,t,i,s=14){this.burst(e,t,at[i],s,"cube")}emitIceBurst(e,t){this.burst(e,t,$1,24,"ice")}emitKeyBurst(e,t){this.burst(e,t,at.amber,22,"star")}burst(e,t,i,s,r){const a=Math.min(Gi,Math.floor(s)),c=Math.random()*xi;for(let o=0;o<a;o++){const l=o%3===1,u=r==="cube"&&o%3===2,h=c+(o+Math.random()*.65)*xi/a,d=(l?185:94)+Math.random()*146,f=this.spawn(l?"spark":u?"splash":r,e,t,i,(l?.135:u?.2:.31)+Math.random()*.2);f.vx=Math.cos(h)*d,f.vy=Math.sin(h)*d-(l?0:70),f.gravity=l||r==="star"?92:670,f.drag=l?4.6:2.8,f.size=l?3+Math.random()*4:u?2+Math.random()*2.5:4+Math.random()*4.2,f.spin=Math.random()*20-10}}emitVictoryBurst(e,t,i,s){for(let r=0;r<144;r++){const a=r%2?1:-1,c=a*(Math.random()*1.1-.19),o=.38+Math.random()*.76,l=this.spawn(r%5===0?"star":"confetti",e+a*i*.31,t+s*.15,at[Cu[r%Cu.length]],1.05+Math.random()*.85);l.age=-(r%3)*.085,l.vx=Math.sin(c)*o*i*.87,l.vy=-(Math.cos(c)*o+.23)*s,l.gravity=1.58*s,l.drag=1.45,l.size=2.8+Math.random()*4,l.spin=Math.random()*23-11.5}}emitBeam(e,t,i,s,r){const a=this.beams[this.nextBeam];this.nextBeam=(this.nextBeam+1)%Ws,a.start(e,t,at[r],K1),a.toX=i,a.toY=s}emitPopup(e,t,i,s){const r=this.popups[this.nextPopup];return this.nextPopup=(this.nextPopup+1)%us,r.start(e,t,at[s],Q1),r.ammo=0,r.text=i,r.tilt=Math.random()*.25-.125,r}update(e){const t=Math.min(e,.05);if(t>0){for(let i=0;i<Gi;i++){const s=this.particles[i];if(!(s.age>=s.life)&&(s.age+=t,!(s.age<0||s.age>=s.life))){if(s.kind==="juice"||s.kind==="foam"){const r=s.age/s.life,a=r*(.6+.4*r),c=4*a*(1-a);s.x=s.originX+s.vx*a+s.bendX*c,s.y=s.originY+s.vy*a+s.bendY*c}else if(s.kind!=="puff"){const r=(1-Math.exp(-s.drag*s.age))/s.drag;s.x=s.originX+s.vx*r,s.y=s.originY+s.vy*r+s.gravity*(s.age-r)/s.drag}}}for(let i=0;i<Ws;i++){const s=this.beams[i];s.age<s.life&&(s.age+=t)}for(let i=0;i<us;i++){const s=this.popups[i];s.age<s.life&&(s.age+=t,s.age>=s.life&&(s.text=""))}}}render(e){e.save(),e.lineCap=e.lineJoin="round";const t=e.globalAlpha;e.globalCompositeOperation="source-over";for(let i=0;i<Ws;i++){const s=this.beams[i];s.age<s.life&&nv(e,s,t)}for(let i=0;i<Gi;i++){const s=this.particles[i];s.age>=0&&s.age<s.life&&sv(e,s,t)}for(let i=0;i<us;i++){const s=this.popups[i];s.age<s.life&&rv(e,s,t)}e.restore()}clear(){for(let e=0;e<Gi;e++)this.particles[e].age=this.particles[e].life;for(let e=0;e<Ws;e++)this.beams[e].age=this.beams[e].life;for(let e=0;e<us;e++){const t=this.popups[e];t.age=t.life,t.text=""}this.nextParticle=this.nextBeam=this.nextPopup=0}}function Ms(n,e,t){n.beginPath(),n.moveTo(0,-e),n.quadraticCurveTo(e*.09,-e*.09,e*.85,0),n.quadraticCurveTo(e*.09,e*.09,0,e),n.quadraticCurveTo(-e*.09,e*.09,-e*.85,0),n.quadraticCurveTo(-e*.09,-e*.09,0,-e),n.closePath(),n.fillStyle=t,n.fill()}function yi(n,e,t,i,s){n.beginPath(),n.arc(e,t,i,0,xi),n.fillStyle=s,n.fill()}function qh(n,e,t,i,s){yi(n,e,t,i,s.dark),yi(n,e,t-.045*i,i*.9,s.main),yi(n,e-i*.17,t-i*.23,i*.63,s.light),yi(n,e-i*.36,t-i*.44,i*.235,"#FFFFFF"),!(i<4)&&(n.beginPath(),n.arc(e,t,i*.72,.42,1.36),n.lineWidth=i*.14,n.strokeStyle="#FFFFFFB8",n.stroke())}function Yh(n,e,t,i,s,r){n.save(),n.translate(e,t),n.rotate(i),n.scale(s,s),n.beginPath(),n.moveTo(-2.2,0),n.bezierCurveTo(-1,-.4,.43,-1.7,1.07,-.53),n.bezierCurveTo(1.75,.85,-.01,1.32,-2.2,0),n.fillStyle=r.main,n.fill(),n.strokeStyle=r.dark,n.lineWidth=.18,n.stroke(),yi(n,.37,-.39,.26,"#FFF7EE"),n.restore()}function nv(n,e,t){const i=e.age/e.life,s=t*Math.min(1,(1-i)*1.65),r=1-i*.61,a=e.toX-e.x,c=e.toY-e.y,o=Math.hypot(a,c),l=Math.min(.078,12/(o||1)),u=-c*l,h=a*l,d=e.color;if(o>0){n.beginPath(),n.moveTo(e.x,e.y),n.quadraticCurveTo(e.x+a*.5+2*u,e.y+c*.5+2*h,e.toX,e.toY),n.globalAlpha=s*.42,n.strokeStyle=d.glow,n.lineWidth=r*18,n.stroke(),n.globalAlpha=s*.76,n.strokeStyle=d.main,n.lineWidth=r*9,n.stroke(),n.strokeStyle=d.light,n.lineWidth=r*4.8,n.stroke();const v=Math.max(2,Math.min(12,Math.ceil(o/29)));n.globalAlpha=s;for(let p=0;p<v;p++){const _=((p+.25)/v+i*1.14)%1,M=4*_*(1-_),E=e.x+a*_+u*M,y=e.y+c*_+h*M,R=(3.6+M*5+Math.sin(_*15-8*i))*r;qh(n,E,y,R,d),yi(n,E-(a*9+c*2)/o,y-(c*9-a*2)/o,r*1.3,"#FFFDEF")}}n.save(),n.globalAlpha=s,n.translate(e.toX,e.toY);const f=9+26*i;for(let v=0;v<5;v++){const p=v*xi/5+.38;Yh(n,Math.cos(p)*f,Math.sin(p)*f,p,r*(3.4+v%2),d)}n.rotate(.17+i*.62);const m=14+Math.sin(i*Math.PI)*13;Ms(n,m*1.15,d.main),Ms(n,m,"#FFDE72"),Ms(n,m*.78,"#FFFFFF"),n.restore()}function iv(n,e){n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.lineTo(-1,.54),n.closePath(),n.fillStyle=e.main,n.fill(),n.lineWidth=.22,n.strokeStyle=e.deep,n.stroke(),n.beginPath(),n.moveTo(-1,-.5),n.lineTo(0,-1),n.lineTo(1,-.5),n.lineTo(0,0),n.fillStyle=e.light,n.fill(),n.beginPath(),n.moveTo(0,0),n.lineTo(1,-.5),n.lineTo(1,.54),n.lineTo(0,1),n.fillStyle=e.dark,n.fill(),Ms(n,.45,"#FFF9E8")}function sv(n,e,t){const i=e.age/e.life,s=e.color,r=e.size;if(n.globalAlpha=t*Math.min(1,(1-i)*3.2),e.kind==="puff"){const c=r*(1-.66*(1-i)**2);n.globalAlpha=t*(1-i),n.beginPath(),n.ellipse(e.x,e.y,c,c*.74,0,0,xi),n.lineWidth=8-i*6,n.strokeStyle=s.glow,n.stroke(),n.lineWidth=3-i*2,n.strokeStyle="#FFE392",n.stroke();for(let o=0;o<8;o++){const l=e.angle+o*xi/8;yi(n,e.x+c*Math.cos(l),e.y+c*.74*Math.sin(l),5*(1-i),"#FFF9DF")}return}if(e.kind==="juice"||e.kind==="foam"){const c=r*(.91+Math.sin(e.angle+i*12)*.09);e.kind==="juice"?qh(n,e.x,e.y,c,s):(yi(n,e.x,e.y,c,"#FFFFFFCA"),n.lineWidth=.75,n.strokeStyle=s.main,n.stroke());return}if(e.kind==="splash"){const c=Math.atan2(e.y-e.originY,e.x-e.originX);Yh(n,e.x,e.y,c,r*(1-.5*i),s);return}const a=e.angle+e.age*e.spin;if(n.save(),n.translate(e.x,e.y),e.kind==="spark"||e.kind==="star"){const c=e.kind==="spark",o=r*(c?Math.sin(i*Math.PI)*1.5:1.3+.35*Math.sin(i*14));n.rotate(a*.25),Ms(n,o,c?s.light:s.main),Ms(n,o*.72,"#FFFFFF")}else{n.rotate(a);const c=.42+Math.abs(Math.sin(a*1.4))*.58;n.scale(c*r,r),e.kind==="confetti"?(n.fillStyle=Math.cos(a)>0?s.main:s.light,n.fillRect(-.62,-1,1.24,2),n.fillStyle=s.light,n.fillRect(-.62,-1,.25,2)):iv(n,s)}n.restore()}function rv(n,e,t){const i=e.age/e.life,s=1-.64*Math.exp(-11*i)*Math.cos(26*i);n.save(),n.globalAlpha=t*Math.min(1,(1-i)*2.5),n.translate(e.x,e.y-57*(2*i-i*i)),n.rotate(e.tilt),n.scale(s,s);const r=n.createLinearGradient(0,-11,0,11);r.addColorStop(0,"#FFFBE8"),r.addColorStop(.54,e.color.light),r.addColorStop(1,e.color.main),Jt(n,e.text,0,0,23,r,Ei.ink),n.restore()}const Zh=3,qr=.22,av=.35,Xs=.65,mo=.55,bs=Math.PI*2,{ink:it,inkSoft:cn,card:hl,border:ir}=Ei,[Kh,Gl,kl,Yi]=Ei.wood,Ti="#FFF5DA",pt="#FFFFFF",zl=["red","green","blue","amber","purple"],Ft=(n,e)=>({x:n,y:e}),ov=(n,e,t,i=22)=>n+(e-n)*(1-Math.exp(-t*i));function nt(n,e,t,...i){const s=n.createLinearGradient(0,e,0,e+t);return i.forEach((r,a)=>s.addColorStop(a/(i.length-1),r)),s}function Nt(n,e,t){n.strokeStyle=e,n.lineWidth=t,n.stroke()}function mr(n,e,t,i=1){n.fillStyle=e,n.fill(),t&&Nt(n,t,i)}function Me(n,e,t,i,s,r,a,c,o=1){ni(n,e,t,i,s,r),mr(n,a,c,o)}function Ht(n,e,t,i,s,r,a=1){n.beginPath(),n.arc(e,t,i,0,bs),mr(n,s,r,a)}function ps(n,e,t,i,s){const r=n.createRadialGradient(e,t,0,e,t,i);r.addColorStop(0,s),r.addColorStop(1,s.slice(0,7)+"00"),n.fillStyle=r,n.fillRect(e-i,t-i,2*i,2*i)}function vn(n,e,t,i,s,r,a,c=1){n.beginPath(),n.ellipse(e,t,i,s,0,0,bs),mr(n,r,a,c)}const Pu=new Map;function je(n,e,t,i,s=1){let r=Pu.get(e);r||(r=new Path2D(e),Pu.set(e,r)),t&&(n.fillStyle=t,n.fill(r)),i&&(n.strokeStyle=i,n.lineWidth=s,n.stroke(r))}function Rs(n,e,t,i,s=pt){n.save(),n.translate(e,t),n.scale(i,i),je(n,"M0 -1Q.09 -.06 .84 0Q.09 .06 0 1Q-.09 .06 -.84 0Q-.09 -.06 0 -1Z",s),n.restore()}function Ts(n,e,t,i,s=!0){n.save(),n.translate(e,t),n.scale(i/24,i/24);const r="M-4 -20Q0 -28 4 -20L9 -11L20 -9Q27 -8 22 -2L14 6L16 17Q17 25 10 21L0 16L-10 21Q-17 25 -16 17L-14 6L-22 -2Q-27 -8 -20 -9L-9 -11Z";if(!s){je(n,r,"#F6E3C2","#C39163",2.4),n.restore();return}n.translate(0,2),je(n,r,"#DF802A","#A25129",2.4),n.translate(0,-3),je(n,r,nt(n,-23,45,"#FFFFA1","#FFCD37","#FF9621"),"#AF5926",2),n.scale(.79,.79),je(n,r,"#FFEC794D","#FFF89C",1.65),je(n,"M-18 -5L-8 -7L-3 -15Q-3 -3 -18 -5",pt),n.restore()}function Ye(n,e,t,i,s,r,a=1/0,c){n.save(),n.translate(t,i),n.scale(Math.min(1,a/(e.length*s*.8)),1),e.includes("(")&&(n.beginPath(),e=e.replace(/[()]/g,(o,l)=>{const u=(l+.5-e.length/2)*s*.8,h=(o==="("?1:-1)*s*.125;return n.moveTo(u+h,-s*.4),n.quadraticCurveTo(u-h*2.5,0,u+h,s*.4)," "}),Nt(n,r,s*.18)),Jt(n,e,0,0,s,r,c),n.restore()}function lv(n,e){const t=n/e<1.05,i=t&&n/e>.515&&e>=560,s=i?Math.min(72,n*.17):0,r=t?Math.min(52,Math.max(46,e*.057)):Math.min(64,e*.098),a={x:0,y:0,w:n,h:r},c=t?Math.min(58,Math.max(50,e*.062)):Math.min(n*.21,e*.132,98),o=Math.min(n*.205,c*(t?.88:.79)),l=i?8:c,u=e-r-l,h=Math.min(n,(e-r)*2.14),d=(n-h)/2,f=Math.min(66,Math.max(56,e*.071)),m=t?Math.min(30,Math.max(26,e*.035)):Math.min(40,u*.066),v=u-f-m,p=t?Math.max(1,Math.min(n*.9,v*(i?.54:.516),v-e*.371)):Math.min(h*.32,u*.81)*1.12,_=p/(t?1.1:1.12),M=Ft(t?n/2:d+h*.196,t?e-l-p/2:r+u/2),E={x:M.x-p/2,y:M.y-p/2,w:p,h:p},y=t?Math.min(n*.216,p*.283):Math.min(h*.084,u*.218),R=t?Ft(M.x,E.y-f*.535):Ft(d+h*.46,M.y),b=Array.from({length:4},(Se,Xe)=>{const K=(Xe-1.5)*y;return Ft(R.x+(t?K:0),R.y+(t?0:K))}),g=t?{x:R.x-y*2.09,y:E.y-f,w:y*4.18,h:f}:{x:E.x+p,y:R.y-y*2.03,w:R.x+y*.51-E.x-p,h:y*4.12},S=Math.min(p*.95,m*10),C={x:M.x-S/2,w:S,h:m,y:t?g.y-m:M.y+(u+p)/4-m/2},w=t?C.y-r:e-r-c*.66,P=t?n-s*2:h*.484,B={x:t?s:d+h*.51,y:r,w:P,h:w},L=i?{x:n-s,y:r,w:s,h:w}:{x:0,y:e-c,w:t?n:h*.4+d,h:c},N=Math.min(P/10.6,w*.091,i?s/2.7:t?29:48),k=Ft(B.x+P/2,r+w/2),Q=Math.min(P/245,w/240),U=Math.min(n/366,e/370,1.23),J=Ft(n/2,e/2),X=Math.min(n-Math.min(n*.04,r*.8),t?640:1320),j=t?Math.max(22,r*.47):r/2,me=r*(t?.78:.72);return{w:n,h:e,portrait:t,sideTools:i,hud:r,hudRect:a,hudWidth:X,hudY:j,hudHeight:me,shelf:c,toolD:o,step:y,size:_,board:M,rail:R,slots:b,hero:k,stageW:P,stageH:w,stageRect:B,chip:N,toyScale:Q,modal:J,modalScale:U,nextRect:C,dockRect:g,boardRect:E,toolsRect:L}}class cv extends tv{constructor(e){super(),this.layout=e}emitPopup(e,t,i,s){const r=this.layout();return r.portrait&&i.startsWith("+")&&(e=r.hero.x+(e-r.hero.x)*(r.sideTools?.5:.64),t=r.nextRect.y-Math.min(64,r.stageH*.23)),super.emitPopup(e,t,i,s)}}function Qh(n,e){switch(e){case"tool:undo":return n.canUndo&&n.tools.undo>0;case"tool:hint":return n.status==="playing"&&n.tools.hint>0&&n.blocks.some(t=>!t.iceCount&&Cs(n,t.color)>=0&&(n.cannons.includes(null)||$s(n,t)));case"tool:melt":return!!_l(n);default:return!0}}function Hl(n){const e=n.portrait?4:2,t=n.portrait?360:780,i=n.portrait?666:594,s=Math.min((n.w-18)/t,(n.h-20)/i,n.portrait?1.3:1.12);return{width:t,height:i,k:s,rows:e}}function $h(n,e){if(n.portrait&&!e.cannons.slice(1).some(Boolean)){const i=Math.min(n.w-10,n.rail.x+220),s=e.cannons[0]?n.slots[0].x+n.step*.44:n.w-i;return{x:(s+i)/2,y:n.rail.y,w:i-s,h:39}}const t=n.portrait?Math.min(440,n.w-74):Math.min(490,n.boardRect.w);return n.portrait?{x:Math.min(n.w/2,n.w-64-t/2),y:n.hud+28,w:t,h:42}:{x:n.board.x,y:(n.hud+n.boardRect.y)/2,w:t,h:Math.min(40,n.boardRect.y-n.hud-9)}}function Lu(n,e,t,i=!1,s=!1,r=!1,a=!1){const{w:c,h:o,hudWidth:l,hudY:u,hudHeight:h,portrait:d,modal:f,modalScale:m,shelf:v,board:p,toolD:_}=n,M=[];function E(R,b,g,S,C,w=C,P=!1){M.push({id:R,label:b,x:g,y:S,w:C,h:w,radius:Math.min(C,w)/2,round:P})}function y(R,b,g,S,C){E(R,b,g,S,C,C,!0)}if(r){const{width:R,height:b,k:g}=Hl(n),S=f.y+(b/2-47)*g,C=(R/2-30)*g,w=(C+12*g)/2;y("ui:rules_x","Close rules",f.x+(R/2-37)*g,f.y-(b/2-38)*g,Math.max(44,44*g)),E("ui:replay_tutorial","Replay Tutorial",f.x-w,S,C,48*g),E("ui:close_rules","Got It!",f.x+w,S,C,48*g)}else if(i)E("ui:skip","Show results",c/2,o/2,c,o);else if(t){for(let R=0;R<e.maxLevels;R++)E("level:"+(R+1),String(R+1),f.x+(R%5-2)*61*m,f.y+(Math.floor(R/5)*61-68)*m,51*m,51*m);y("ui:close","Close",f.x+130*m,f.y-128*m,40*m)}else if(e.status==="playing"){const R=h*.18,b=d?Math.min(70,l*.18):Math.min(l*.265,h*5.16),g=d?44:Math.min(l*.087,Math.max(44,h*.8));E("ui:levels","Levels",(c-l+b)/2+R,u,b,g);const S=(c+l-g)/2-R,C=g+Math.min(l*.009,g*.24);y("ui:rules","How to play",S-C*3,u,g),y("ui:mute","Sound",S-C*2,u,g),y("ui:haptics","Haptics",S-C,u,g),y("ui:retry","Restart",S,u,g);const w=d?44:Math.min(58,n.stageH*.18),P=w/2+3,B=c-n.toolsRect.w/2;y("ui:autorotate",e.autoRotate?"Pause rotation":"Resume rotation",n.sideTools?B:n.stageRect.x+n.stageW-(d?P:w*.8),n.stageRect.y+(n.sideTools?n.stageH/8:d?P:w*.83),w);for(const[L,N]of["Undo","Melt","Hint"].entries()){const k=n.sideTools?B:p.x+(L-1)*_*1.47,Q=n.sideTools?n.hud+(L+1.5)*n.stageH/4:o-v*(d?.51:.54);y("tool:"+N.toLowerCase(),N,k,Q,_)}if(a){const L=$h(n,e);E("ui:tutorial_skip","Skip",L.x+L.w/2-34,L.y,60,44)}!e.blocks.length&&e.remainingVoxels&&y("ui:fast","Fast forward",p.x,p.y,Math.min(_,n.size*.18))}else{const R=f.y+98*m;if(e.status==="won"){const b=s||e.level===e.maxLevels;E(b?"ui:levels":"ui:next",b?"Level Select":"Next Level",f.x,f.y+59*m,245*m,49*m),E(b?"ui:next":"ui:retry",b?e.level===e.maxLevels?"Play Again":"Next Level":"Replay",f.x,f.y+115*m,195*m,42*m)}else E("ui:retry","Retry",f.x+(e.canUndo?72:0)*m,R,(e.canUndo?130:218)*m,52*m),e.canUndo&&E("tool:undo","Undo",f.x-72*m,R,130*m,52*m)}return M}function Vl(n,e,t,i,s,r){for(let a=0;a<r;a++){const c=i*(.1+.85*(a*.618%1)),o=t+s*((a+.5)/r),l=Math.min(4,s*.03)*Math.sin(a*4);n.beginPath(),n.moveTo(e,o),n.bezierCurveTo(e+c*.6,o+l,e+c,o-l,e+i,o),Nt(n,a%3?"#A9592517":"#FFF5CA55",1+a%2*.8),!(a%4)&&(n.beginPath(),n.moveTo(e+c-i*.09,o+2),n.quadraticCurveTo(e+c,o+4+l,e+c+i*.06,o+1),Nt(n,"#AC632727",.8))}}function uv(n,e){const{w:t,h:i,hero:s,stageH:r,stageW:a,portrait:c}=e;n.fillStyle=nt(n,0,i,...Ei.background),n.fillRect(0,0,t,i),ps(n,s.x,s.y,Math.min(a,r)*1.2,"#FFCD8366"),ps(n,t*.28,0,Math.max(t,i)*.68,"#FFDB9B7A"),ps(n,t*.39,i*.2,Math.max(t,i)*.48,"#FFFDF3CE"),n.save(),n.transform(1,0,-.55,1,0,0),n.fillStyle=nt(n,0,i,"#FFFFFF38","#FFFFFF00");for(const o of[.14,.58,1.02])n.fillRect(t*o,0,t*.29,i),n.fillRect(t*(o+.315),0,t*.041,i);if(n.restore(),!c){const o=i*.653;Me(n,0,o,t,i-o,0,nt(n,o,i-o,"#FFE9C7","#FFDBAB","#F8C790")),Me(n,0,o,t,3,0,"#FFF7DCA8"),Vl(n,0,o,t,i-o,32),ps(n,t*.6,i*.9,t*.55,"#FFFBE982")}}function hv(n,e,t){const{w:i,h:s,hero:r,toyScale:a}=e;n.save();for(let c=0;c<36;c++){const o=i*(c*.618%1)+Math.sin(c+t*.5)*8,l=(c*.38263+t*.034)%1,u=(1-l)*(e.portrait?e.rail.y-e.step/2:s*.71);!e.portrait&&o<e.rail.x+e.step*.65||(n.globalAlpha=Math.sin(l*Math.PI)*.67,Ht(n,o,u,3+c%11,"rgba(255, 255, 255, 0.55)"))}n.translate(r.x,r.y),n.scale(a,a);for(const[c,[o,l,u]]of[[-87,-80,11],[89,-89,7],[103,-56,13],[-106,-32,6],[-99,10,12],[92,46,7],[118,20,5],[62,-111,5]].entries()){const h=Math.sin(t*2.9+c*1.65);n.globalAlpha=.76+h*.24,ps(n,o,l,u*2.1,"#FFBA3585"),Rs(n,o,l,u*(1+h*.23))}n.restore()}function Du(n,e,t,i,s,r,a){Me(n,e,t+a+5,i,s,r,"#A958292E"),Me(n,e,t+a,i,s,r,nt(n,t,s,"#E8BE8C","#D69F67","#BC763F"),Yi,2),Me(n,e,t,i,s,r,nt(n,t,s,"#FFE8B7",Kh,Gl),"#AD6334",2),Me(n,e+3,t+3,i-6,s-6,r-3,"#FFF4CF26","#FFF9DAAB",2),n.save(),n.clip(),Vl(n,e,t,i,s,Math.ceil(s/9)),n.restore()}function Bu(n){const{rail:e,step:t,portrait:i}=n,s=t*(i?4.18:1.02),r=i?n.dockRect.h-19:t*4.12,a=i?n.dockRect.y+3:e.y-r/2+t*.03;return{x:e.x-s/2,y:a,w:s,h:r}}const Iu={"tool:undo":["#38BDF8","#0284C7","#09638F"],"tool:melt":["#FBBF24","#F97316","#BB4A16"],"tool:hint":["#C084FC","#A855F7","#7430A8"]};function Wl(n,e){je(n,"M14 3A14 14 0 1 1 10 -10",null,e,4.5),je(n,"M13 -17L15 -6L4 -8Z",e,e,1.6)}function dv(n,e,t){const i="#99562E";switch(e){case"ui:rules":je(n,"M-9 -8C-9 -19 10 -19 10 -8C10 -1 0 -3 0 4",null,i,5.8),Ht(n,0,13,3.3,i);break;case"ui:mute":je(n,"M-16 -5H-10L-3 -12V12L-10 5H-16Z",i,i,1.8),je(n,"M3 -6Q10 0 3 6M9 -11Q21 0 9 11",null,i,3.4);break;case"ui:haptics":Me(n,-6.7,-12.5,13.4,25,3,i,i,2),Me(n,-4.6,-10,9.2,15.5,1,Ti),Ht(n,0,9,1.6,Ti),je(n,"M11 -6Q15 0 11 6M15 -9Q21 0 15 9M-11 -6Q-15 0 -11 6M-15 -9Q-21 0 -15 9",null,i,2.5);break;case"ui:autorotate":Me(n,-10,-12,7,24,2.5,i),Me(n,3,-12,7,24,2.5,i);break;case"ui:resume":Wl(n,i),je(n,"M-4 -6L6 0L-4 6Z",i,i,1.5);break;case"ui:retry":je(n,"M4 -10A11.2 11.2 0 1 0 11 1",null,i,4.5),je(n,"M0 -17L10 -11L0 -4Z",i,i,2);break;case"ui:rules_x":case"ui:close":je(n,"M-9 -9L9 9M-9 9L9 -9",null,i,4.7);break;case"ui:fast":je(n,"M-15 -11L0 0L-15 11ZM2 -11L17 0L2 11Z",i,i,2);break;case"tool:undo":je(n,"M-16 -4L-5 -15Q-3 -17 -3 -14V-9H3C21 -9 22 13 6 15H-2Q-6 15 -5 9Q-5 7 -2 7H4C10 7 10 -1 3 -1H-3V4Q-3 7 -6 5L-16 -4Z",nt(n,-12,28,pt,"#C3F2FF"),"#19588C",1.9);break;case"tool:melt":n.save();for(let s=0;s<8;s++)n.rotate(bs/8),Me(n,-1.5,-19,3,5.5,1.5,"#FFF9A5","#C05119",.9);n.restore(),Ht(n,0,0,11,"#FFF28C","#D45A1B",1.8),je(n,"M0 -9C-1 -5 -8 0 -6 5C-4 11 6 10 7 3Q8 1 5 -4L3 -1Q3 -6 0 -9Z",nt(n,-7,14,"#FFA719","#FF6735"),"#D95417",1.3),je(n,"M1 0Q-5 6 0 7Q5 7 1 0Z","#FFF7AB");break;case"tool:hint":ps(n,0,-3,25,"#FFE896C9"),je(n,"M-5 8Q-5 6 -8 3A10.6 10.6 0 1 1 8 3Q5 6 5 8Z",nt(n,-14,21,"#FFFEC8","#FFE44A","#FFA824"),"#86375F",1.8),je(n,"M-6 -6Q-5 -10 -1 -10M-15 -3H-18M15 -3H18M-11 -13L-13 -16M11 -13L13 -16M0 -17V-20",null,"#FFFCC1",2.15),je(n,"M-3 -2L0 1L3 -2M0 1V7",null,"#DA7418",1.9),Me(n,-5.5,8,11,6,2,pt,"#723873",1.8),Me(n,-3,14,6,2.5,1,"#723873");break}if(t){const s="M-15 -15L15 15";je(n,s,null,Ti,7.5),je(n,s,null,"#E5444A",4.8)}}function Xl(n,e,t,i=!1,s){n.save(),n.translate(e.x,e.y+(t?2:0));const r=Iu[e.id]&&i?["#E5D8C6","#BEA695","#987361"]:Iu[e.id],a=e.radius/30*(t?.93:1)*(r?1:.89);if(n.scale(a,a),Ht(n,0,5,31,"#A55D3038"),Ht(n,0,3,30,Gl,"#AC6938",1.9),Ht(n,0,0,30,nt(n,-30,60,pt,Ti,"#FFDFA7"),"#B67343",1.9),r){const[c,o,l]=r;Ht(n,0,1,26,l,l,1.6),Ht(n,0,-1,26,nt(n,-27,53,pt,c,o),l,1.6),Ht(n,0,-2,23.6,"#FFFFFF00","#FFFFFF69",1.2),je(n,"M-19 -13Q-16 -19 -10 -20M-6 -21H-5",null,pt,2.5),je(n,"M10 19Q16 17 19 11",null,"#FFFFFF70",1.75)}else Ht(n,0,-.5,26,"#FFFEF252","#FFFFF7",1.8),vn(n,-7,-18,8,3,pt);dv(n,e.id,i&&!r),s!==void 0&&(Ht(n,21,21,11.7,s&&!i?nt(n,9,23,"#FF9283","#FF555B","#DF3B42"):kl,"#9E4329",1.6),Jt(n,String(s),21,21,12.5,pt,"#9C372B")),n.restore()}function fv(n,e,t,i,s,r){const a=Math.min(r*.49,(i-t)*.22),c=t+a*.79,o=i-c;if(a<=0)return;Me(n,c-4,s-a/2-4,o+8,a+8,a,"#FFE7BE",ir,1.5),Me(n,c,s-a/2,o,a,a,nt(n,s-a/2,a,"#BD8057","#EDC18B"),"#B87545",1.8),n.save(),n.clip();let l=c;for(const u of zl){const h=e.golemVoxels.filter(m=>m.alive&&m.color===u).length;if(!h)continue;const d=o*h/e.totalVoxels,f=at[u];n.fillStyle=nt(n,s-a/2,a,f.light,f.main,f.dark),n.fillRect(l,s-a/2,d,a),l+=d}for(let u=1;u<9;u++){const h=c+o*u/9;if(h>=l)break;n.fillStyle="#8E42384F",n.fillRect(h-1.4,s-a/2,1.4,a),n.fillStyle="#FFFCE87D",n.fillRect(h,s-a/2,1.6,a)}Me(n,c,s-a*.45,o,a*.22,a,"#FFFFFF65"),n.restore(),Ye(n,e.remainingVoxels+"/"+e.totalVoxels,c+o*.54,s,a*.64,pt,o*.7,it),Ts(n,c-a*.05,s,a*.73)}function pv(n,e,t,i,s,r,a){const{w:c,hudWidth:o,hudHeight:l,hudY:u,portrait:h}=e,d=i.find(S=>S.id==="ui:levels"),f=i.find(S=>S.id==="ui:rules"),m=(c-o)/2,v=u-l/2;if(Me(n,m,v+8,o,l,l*.39,"#A457312B"),Me(n,m,v+4,o,l,l*.39,"#EFC28D",ir,2),Me(n,m,v,o,l,l*.39,nt(n,v,l,hl,"#FFF4D8"),ir,2),Me(n,m+3,v+3,o-6,l-6,l*.33,"#FFFFFF00",pt,1.7),!h){const S=d.x,C=v+l*.06;Me(n,S-l*1.47,C-l*.17,l*2.94,l*.34,l*.14,hl,ir,1.5),Ye(n,"JUICY CRITTER JAM",S,C,l*.183,cn);for(const w of[-1,1])Rs(n,S+w*l*1.32,C,l*.09,"#E6872F")}const p=l*.64,_=d.x-d.w/2,M=u-p/2+(s===d.id?2:0);Me(n,_,M+2,d.w,p,p,"#E99431","#C0793F",1.5),Me(n,_,M,d.w,p,p,nt(n,M,p,"#FFEC99","#FFCD5D"),"#D8943F",1.5),Me(n,_+4,M+3,d.w-8,p*.33,p,"#FFF8CD80");const E="LVL "+t.level+(h?"":" · "+t.levelName.toUpperCase());Ye(n,E,d.x-p*.189,M+p/2,p*(h?.39:.43),it,d.w-p*.86),n.beginPath();const y=_+d.w-p*.38;n.moveTo(y-p*.1,u-1),n.lineTo(y,u+p*.07),n.lineTo(y+p*.1,u-1),Nt(n,it,p*.077);const R=_+d.w+l*(h?.14:.52),b=f.x-f.radius-l*(h?.15:.32),g=h?0:Math.min((b-R)*.4,l*4.6);if(fv(n,t,R,b-g,u,l),!h)for(const[S,C,w]of[[0,"SCORE",String(t.score)],[1,"COMBO","x"+t.combo]]){const P=b-g*(S?.23:.69);Me(n,P-g*.207,u-p*.55,g*.414,p*1.1,p*.4,S?"#FFE7C6":"#FFEDBB","#E7BD83",1.3),Ye(n,C,P,u-p*.23,p*.24,cn,g*.35),Ye(n,w,P,u+p*.19,p*.39,it,g*.35)}for(const S of i){if(!S.round)continue;const C=S.id.startsWith("tool:")?t.tools[S.id.slice(5)]:void 0,w=S.id==="ui:mute"&&r||S.id==="ui:haptics"&&!a,P=!Qh(t,S.id);P&&(n.globalAlpha=.64);const B=S.id==="ui:autorotate"&&!t.autoRotate?{...S,id:"ui:resume"}:S;Xl(n,h&&C!==void 0?{...B,radius:S.radius*.94}:B,S.id===s,w||P,C),n.globalAlpha=1,!P&&S.id==="tool:melt"&&t.gates.some(L=>L.locked)&&va(n,S.x-S.radius*.79,S.y-S.radius*.52,S.radius*.38)}}function mv(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i);const s="M-68 -9Q0 28 68 -9";je(n,s,null,"#AF5129",10),je(n,s,null,"#FFD447",7),je(n,s,null,"#FFFBE3",3);for(const r of[-1,1])n.save(),n.scale(r,1),je(n,"M54 -15L77 -13L65 6Z","#FFF678","#B7592A",2.6),n.restore();n.restore()}function Nu(n,e,t,i){n.save(),n.translate(e,t),n.scale(i,i),n.rotate(-.35);const s="M-5 24V5C-5 -2 5 -2 5 5V16C5 10 14 10 14 16C16 10 23 13 23 19C26 14 32 17 32 23V32Q32 38 26 45H3Q-1 42 -13 28C-19 21 -12 17 -5 24Z";n.translate(1,3),je(n,s,"#96482477"),n.translate(-1,-3),je(n,s,nt(n,20,24,pt,"#FFE1A3"),it,2.8),Me(n,1,42,27,9,4,"#FFB136",it,2.4),je(n,"M5 16V20M14 16V20M23 19V22",null,it,2.2),n.restore()}const Uu=[["1. 1 CELL = 1 SHOT","EACH FRUIT CELL = 1 AMMO","TAP TO SLIDE OR DRAG OUT","SAME COLOR MERGES AMMO!"],["2. FRONT BLAST","HITS FRONT CUBES ONLY (±52°)","MATCH EXPOSED 3D COLORS","TRAY JAMMED? UNDO OR RETRY"],["3. CONTINUOUS WAVES","NEW BLOCKS DROP IN AS YOU CLEAR","WATCH NEXT BAR FOR UPCOMING","MAKE ROOM FOR BIG BLOCKS"],["4. SPIN 360° & SPECIALS","DRAG 3D TOY TO AIM BACK","CLEAR TO THAW · KEY UNLOCKS","RAIL BLOCKS FOLLOW ARROWS"]];function gv(n,e,t,i){const{width:s,height:r,k:a,rows:c}=Hl(e),o=c===4,l=4/c,u=(s-40-10*(l-1))/l,h=(r-154-10*(c-1))/c;n.save(),n.fillStyle="#47232088",n.fillRect(0,0,e.w,e.h),n.translate(e.modal.x,e.modal.y),n.scale(a,a);const d=-s/2,f=-r/2;Me(n,d,f,s,r,28,"#FFF6DA"),Al(n,d,f,s,r,13),Ts(n,d+39,f+38,17),Ye(n,"HOW TO PLAY",0,f+39,o?24:29,it);for(const[m,[v,...p]]of Uu.entries()){const _=["#C8274B","#BD530A","#246FC1","#16775B"][m],M=d+20+u/2+m%l*(u+10),E=f+68+h/2+Math.floor(m/l)*(h+10);n.save(),n.translate(M,E),Me(n,-u/2,-h/2+3,u,h,16,"#EEC893"),Me(n,-u/2,-h/2,u,h,16,nt(n,-h/2,h,pt,"#FFFCF3"),"#E6B57C",1.6),n.save(),n.translate(o?-97:0,o?0:-19),n.scale(o?.76:1,o?.76:1),vn(n,0,0,78,53,_+"18"),xf(n,m),n.restore();const y=o?58:0,R=o?185:u-22;Ye(n,v,y,o?-34:-82,o?16.5:19,_,R,pt),p.forEach((b,g)=>{const S=o?-6+g*21:45+g*20;Ye(n,b,y,S,o?12.3:14,g?cn:it,R)}),n.restore()}n.restore();for(const m of t){if(m.round){Xl(n,m,i===m.id);continue}const v=m.id==="ui:close_rules",p=v?"#117646":Yi,_=m.y-m.h/2+(i===m.id?3:0),M=m.x-m.w/2,E=v?nt(n,_,m.h,"#8CF0AE","#21C878","#129357"):nt(n,_,m.h,"#FFEEBB","#FFCF73","#F6A742");Me(n,M,_+4,m.w,m.h,m.h/2,p),Me(n,M,_,m.w,m.h,m.h/2,E,p,2),Me(n,M+9,_+3,m.w-18,m.h*.38,m.h/4,"#FFFFFF40"),Ye(n,m.label.toUpperCase(),m.x,_+m.h/2,(v?19:16)*a,v?pt:it,m.w*.86,v?p:void 0)}return"HOW TO PLAY. "+Uu.flat().join(". ")}function Ou(n,e,t,i){const s=e.length*i*.8;Ye(n,e,-i*.79,t,i,cn),Ts(n,s/2,t,i*.64)}function _v(n,e,t,i,s,r,a,c){const{w:o,h:l,modal:u,modalScale:h}=e,d=t.status==="won",f=d&&(c||t.level===t.maxLevels),m=Object.values(r),v=m.length,p=m.reduce((E,y)=>E+y.stars,0);let _=d?"SWEET VICTORY!":"TRAY FULL!";s?_="SELECT LEVEL":f&&(_=(v===t.maxLevels?"ALL ":"LEVEL ")+t.maxLevels+" CLEAR!");const M=s||f?v+"/"+t.maxLevels+(s?"":" LEVELS")+" · "+p+"/"+t.maxLevels*3:"";if(n.fillStyle="rgba(74, 44, 42, 0.36)",n.fillRect(0,0,o,l),n.save(),n.translate(u.x,u.y),n.scale(h,h),Me(n,-170,-166,340,332,26,hl),Al(n,-172,-168,344,336,12),s)Ye(n,_,0,-136,19,it),Ou(n,M,-111,14);else if(d){Ye(n,_,0,-125,25,it,280);for(const E of[-1,1,0])Ts(n,E*57,E?-74:-78,E?22:28,E+1<t.starsEarned);Rs(n,-92,-83,9,"#FFAC25"),Rs(n,91,-63,8,"#FFAC25"),Me(n,-137,-40,274,64,15,"#FFECCE"),Ye(n,"SCORE "+t.score,-65,f?-28:-24,15,it,130),Ye(n,"+"+t.efficiencyBonus+" BONUS",68,f?-28:-24,13,cn,120),Ye(n,"MOVES "+t.moves,f?-65:-97,f?-9:5,11,cn,65),Ye(n,"BEST "+r[t.level].bestScore,f?68:-2,f?-9:5,12,cn,91),f?Ou(n,M,11,14):Ye(n,"MIN "+r[t.level].bestMoves+" MOVES",91,5,11,cn,77)}else{Ye(n,_,0,-124,26,it),Ye(n,"ALL 4 SLOTS FULL",0,-90,14,cn),Ye(n,"NO MATCHING FRUIT!",0,-68,16,it);const E=(y,R,b)=>{Me(n,-136,R-22,272,44,16,y==="TRAY"?"#FFE2CB":"#DDF6C7"),Ye(n,y,-88,R,15,it),b.forEach((g,S)=>{const C=-21+S*43;Ht(n,C,R,18,Ti,at[g].dark,2),ii(n,g,C,R,30)})};E("TRAY",-25,t.cannons.flatMap(y=>y?[y.color]:[])),E("NEED",26,zl.filter(y=>t.exposedColorCounts[y]))}n.restore();for(const E of i){if(E.round){Xl(n,E,E.id===a);continue}const y=s&&E.id==="level:"+t.level,R=!s&&E===i[0],b=E.y-E.h/2+(a===E.id?3:0),[g,S,C,w]=R?d?["#A7F7A7","#28CF78","#16A563","#19613D"]:["#FFA891","#FF645F","#EF4544","#A72B34"]:!d&&!s?["#98E6FF","#38BDF8","#0284C7","#155883"]:y?["#FFF59F","#FFCE54","#FFA020","#A96722"]:s?["#FFFCDF","#FFEAC6","#FFDBA7","#CB8950"]:["#F9CE89","#D88A46","#B96932","#7D421D"],P=E.x-E.w/2,B=s?h*14:E.h/2;Me(n,P,b+3*h,E.w,E.h,B,w),Me(n,P,b,E.w,E.h,B,nt(n,b,E.h,g,S,C),w,1.8*h),Me(n,P+5*h,b+3*h,E.w-10*h,E.h*.39,B,"#FFFFFF3A");const L=s?r[Number(E.label)]:void 0,N=b+E.h/2,k=N-(L?.bestMoves?12:L?6:0)*h;if(Ye(n,E.label.toUpperCase(),E.x,k,h*(R?20:16.5),s?it:pt,E.w*.88,s?void 0:w),L){const Q=N+(L.bestMoves?4:12)*h;for(let U=0;U<3;U++)Ts(n,E.x+(U-1)*14*h,Q,h*6.5,U<L.stars);L.bestMoves&&Ye(n,L.bestMoves+" MOVES",E.x,N+17*h,h*8,cn,h*42)}}return M?_+" "+M+" ★":_}function ms(n,e,t){const{size:i,board:s}=n,r=i*((t.start+t.span/2)/e.cols-.5),a=(n.boardRect.w+i)/4;switch(t.side){case"top":return Ft(s.x+r,s.y-a);case"bottom":return Ft(s.x+r,s.y+a);case"left":return Ft(s.x-a,s.y+r);case"right":return Ft(s.x+a,s.y+r)}}function go(n,e,t,i,s){const r=ms(e,t,i),a=at[i.color],c=e.size/100,o=i.span*100/(i.side==="top"||i.side==="bottom"?t.cols:t.rows);n.save(),n.translate(r.x,r.y),n.scale(c,c);const l={top:0,right:.25,bottom:.5,left:.75}[i.side]*bs;if(n.rotate(l),s){const u=.9+s*.85;Me(n,-o/2-u,-2.6-u,o+u*2,5.2+u*2,2.4,"#FFBB37BC","#F46938",.52),Ht(n,0,0,4.2+u,"#FFF478","#F46938",.55)}Me(n,-o/2,-2.5,o,5.2,1,nt(n,-2.5,5.2,a.light,a.main,a.dark),s?"#FFFADD":a.deep,s?.74:.37),Me(n,-o/2+1,-1.87,o-2,.91,.45,"#FFFFFF61");for(const u of[-1,1]){Me(n,u*(o/2-.86)-1.2,-3.04,2.4,6.18,.8,nt(n,-3.04,6.18,"#FFF9CB",Kh,kl),Yi,.35);for(const h of[.225,.352]){const d=u*o*h;n.beginPath(),n.moveTo(d-1.35,.85),n.lineTo(d,-.55-s*.3),n.lineTo(d+1.35,.85),Nt(n,"#FFFEF3E0",.73)}}n.rotate(-l),e.portrait&&i.side==="bottom"&&n.scale(.79,.79),Ht(n,0,0,4.15,a.light,a.deep,.4),Ht(n,0,0,3.63,"#FFF5DE",pt,.42),i.locked?Sl(n,0,0,4.03):ii(n,i.color,0,0,5.6),n.restore()}function Gu(n,e,t,i,s=!1){const{board:r,rail:a,slots:c,size:o,step:l,portrait:u}=e,h=Math.min(l*.183,o*.054),d=u?r.y-a.y:a.x-r.x,f=e.boardRect.w/2,m=t.gates.some(_=>_.side==="right"&&_.start===0),v=!u&&m?-f-h*.36:-f+1,p=u?v-13:-d+l*.51;n.save(),n.translate(r.x,r.y),u||n.rotate(Math.PI/2);for(const _ of t.cannons){if(s||!_||_.state!=="charging")continue;const M=t.gates.find(N=>N.id===_.sourceGateId),E=ms(e,t,M),y=u?E.x-r.x:E.y-r.y,R=u?E.y-r.y:r.x-E.x;if(R<-.5*o)continue;const b=R>o*.5,g=b||u&&m&&M.side==="right"&&M.start>0,S=b?-1:Math.sign(y),C=Math.min(h*.42,(e.w/2-f)/3.1,u?6.6:4.6),w=S*(f+C*(g?2.45:.82)),P=-f-C*(g?u?1.85:3:.72),B=S*l*(g?1.92:1.77),L=[Ft(y,R)];b?L.push(Ft(y,f-C*.55),Ft(w,f-C*.55)):L.push(Ft(w,R)),L.push(Ft(w,P),Ft(B,P),Ft(B,p)),Ac(n,L,C,_.color,Math.min(1,_.chargeProgress*2),!1,i,!1)}s&&!u&&m&&Me(n,-o/4,v-2,o/2,h*.48,4,Gl,Yi,1.4);for(const[_,M]of t.cannons.entries()){if(!s&&!M)continue;const E=(_-1.5)*l,y=u?E:(_-1.5)*o*(m?.136:.166),R=(p-v)*.31,b=[[y,v],[y,v+R],[E,p-R],[E,p]];n.globalAlpha=!s&&M?.state==="waiting"?.5:1,Ac(n,b,h,M?.color??"blue",s?0:M.chargeProgress,!1,i,!1)}if(n.restore(),!s)for(const[_,M]of t.cannons.entries()){if(M?.chargeProgress!==1)continue;const E=M.state==="waiting",y=E&&t.exposedColorCounts[M.color]>0,R=c[_],b=(v+p)/2,g=u?R.x-l*.06:r.x-b,S=u?e.boardRect.y-8:R.y,C=Math.min(l*.0116,u?.57:Math.abs(p-v)/55,1.19);n.save(),n.translate(g,S),n.rotate(u?0:.08),n.scale(C,C),Me(n,-27,-11,54,24,8,"#C17026","#984A21",1.6),Me(n,-27,-12,54,22,8,nt(n,-12,23,"#FFF69E","#FFC038"),"#C17026",1.5),y?(Ye(n,"TURN",6,-1,12,it,34),n.translate(-18,-1),n.scale(.37,.37),Wl(n,it)):Jt(n,E?"WAIT":"100%",0,-1,13.4,E?it:pt,E?void 0:it),n.restore()}}function vv(n,e,t){const{board:i,size:s}=e,r=i.x-s/2,a=i.y-s/2,c=(e.boardRect.w-s)/2,o=s/t.cols;Me(n,r-c,a-c,s+2*c,s+2*c,c*1.84,Ei.bevel),Al(n,r-c,a-c,s+2*c,s+2*c,c);for(let l=0;l<t.rows;l++)for(let u=0;u<t.cols;u++){const h=r+u*o,d=a+l*o,f=(l+u)%2?Ei.tile:Ei.tileAlt;Me(n,h+1,d+1,o-2,o-2,o*.14,"#FFFAE4"),Me(n,h+1,d+1,o-2,o*.975-2,o*.14,nt(n,d,o,"#F8DFB7",f,f))}}function qs(n,e,t,i){const s=(a,c)=>e.cells.some(o=>o.dr===a&&o.dc===c),r=e.cells[0];for(const a of e.cells){const{dr:c,dc:o}=a,l=t.x+o*i,u=t.y+c*i;_i(n,l,u,i,e.color,{connectLeft:s(c,o-1),connectRight:s(c,o+1),connectTop:s(c-1,o),connectBottom:s(c+1,o),showRune:a!==r||!(e.axisLock||e.hasKey)}),a===r&&(e.axisLock||e.hasKey)&&ii(n,e.color,l+i*(e.hasKey?.44:.5),u+i*(e.hasKey?.58:.49),i*.52),e.iceCount&&Zu(n,l,u,i,e.iceCount)}if(e.hasKey&&va(n,t.x+(r.dc+.78)*i,t.y+(r.dr+.22)*i,i*.22),e.axisLock){const a=e.hasKey?e.cells.at(-1):r;Ku(n,t.x+(a.dc+.5)*i,t.y+(a.dr+.5)*i,i,e.axisLock==="vertical")}}function Ys(n,e,t,i,s,r){n.save(),n.translate(t.x,t.y),n.beginPath();for(const{dr:a,dc:c}of e.cells){const o=[[c,a],[c+1,a],[c+1,a+1],[c,a+1]];for(let l=0;l<4;l++){const[u,h]=o[l],[d,f]=o[(l+1)%4];e.cells.some(m=>m.dr===a+u-d&&m.dc===c+f-h)||(n.moveTo(u*i,h*i),n.lineTo(d*i,f*i))}}n.lineCap="round",Nt(n,"#FB70299C",i*(.074+r*.035)),Nt(n,s,i*(.033+r*.024)),n.restore()}function ku(n,e,t,i,s){const r=Math.hypot(e.x-t.x,e.y-t.y);if(r<1)return;n.save(),n.translate(e.x,e.y),n.rotate(Math.atan2(t.y-e.y,t.x-e.x));const a=Math.min(r,i),c=r-(.22+.06*Math.sin(s*5))*a;n.beginPath(),n.moveTo(0,0),n.quadraticCurveTo(c*.48,-a*.31,c,0),n.lineCap=n.lineJoin="round",n.setLineDash([a*.105,a*.146]),n.lineDashOffset=-s*a*.68,Nt(n,"#FFF9BEAD",a*.18),Nt(n,"#E95E37",a*.125),Nt(n,"#FFEB69",a*.071),n.setLineDash([]),n.translate(c,0),n.rotate(Math.atan2(a*.62,c*1.04)),n.beginPath(),n.moveTo(-a*.19,-a*.177),n.lineTo(a*.098,0),n.lineTo(-a*.19,a*.177),n.closePath(),mr(n,"#FFDE44","#E95E37",a*.04),n.restore()}function _o(n){return n.portrait?n.dockRect.h/98:n.step/80}function Mv(n,{x:e,y:t,w:i,h:s},r){const a=t+s/2,c=s*.11,o=i*.2,l=i*.17;if(Me(n,e,t+2,i,s-3,s/2,kl,Yi),Me(n,e,t+1,i,s-4,s/2,nt(n,t,s,pt,Ti),ir),Me(n,e+c,t+c,o-c,s-c*2-1,s/2,nt(n,t,s,"#FFEE93","#FFB231"),"#DF8D30"),Ye(n,"NEXT",e+(o+c)/2,a,s*.44,it,o-c*3),!r.length){Ye(n,"ALL ON BOARD",e+(i+o)/2,a,s*.42,cn,i-o-c*4);return}const u=Math.min(r.length,3),h=(i-o-l)/3;for(let f=0;f<u;f++){const m=r[f],v=e+o+(f+(3-u)/2)*h;f&&Me(n,v,t+s*.24,1.4,s*.46,1,"#E7BF8C"),Kr(n,v+c,t+1,h-c*2,s-3,m.color,m.cells,{hasKey:m.hasKey,iceCount:m.iceCount,axisLock:m.axisLock,showCount:!0})}const d=r.length>u?"+"+(r.length-u):String(u);Me(n,e+i-l,t+c,l-c,s-c*2-1,s/2,cn,Yi),Ye(n,d,e+i-(l+c)/2,a,s*.45,pt,l-c*3,it)}function Sv(n,e,t){n.save(),n.translate(e.x,e.y+t*.063),n.scale(t/100,t/100),vn(n,0,4,40,24,"#FFF1BC","#DA9254",1.7),vn(n,0,1,40,24,nt(n,-23,48,"#FBCB90","#FFDE9B"),"#A96236",1.8),vn(n,0,0,33.5,18.7,nt(n,-19,39,"#A65931","#EEB06E"),"#A45C30",1.45),n.clip(),vn(n,0,7,32,17.5,nt(n,-12,33,"#D89153","#F1BD80"),"#BA6F3A",1.35),vn(n,0,7.5,8,4,"#B8663454");for(let i=-1;i<=1;i++)vn(n,i*8,i?1:-1,2.9,2.4,"#B8663454");n.restore()}function Av(n,e,t,i){const s=zl.filter(a=>t.exposedColorCounts[a]),r=e.chip;for(const[a,c]of s.entries()){const o=at[c],l=a-(s.length-1)/2,u=e.sideTools?e.stageRect.x/2:e.portrait?a%2?e.w-r*1.48:r*1.48:e.hero.x+l*2.45*r,h=e.sideTools?e.hero.y+l*1.68*r:e.hud+e.stageH+(e.portrait?-r*(.81+1.4*Math.floor(a/2)):e.shelf*.29);if(n.save(),n.translate(u,h),n.scale(r/40,r/40),t.frontFacingColorCounts[c]&&(Me(n,-45,-25,90,50,25,"#FFE941","#E68D0A",2.5),Me(n,-43,-23,86,46,23,"#FFF8B7","#FFF976",2)),i){const d=2.3+2.7*i;Me(n,-40-d,-20-d,80+d*2,40+d*2,24+d,"#FFDE53","#EF6234",3)}Me(n,-40,-16,80,39,20,"#C374464F"),Me(n,-40,-20,80,40,20,nt(n,-20,40,o.light,o.main,o.dark),pt,3),Ht(n,-19,0,16,Ti,pt,1.2),ii(n,c,-19,0,27.5),Jt(n,String(t.exposedColorCounts[c]),15,0,18,pt,it,33),n.restore()}}function On(n,e,t){const i=n.cells.reduce((c,o)=>c+o.dc,0)/n.cells.length,s=n.cells.reduce((c,o)=>c+o.dr,0)/n.cells.length,r=n.cells.reduce((c,o)=>Math.hypot(o.dc-i,o.dr-s)<Math.hypot(c.dc-i,c.dr-s)?o:c),a=Math.abs(r.dc-i)<=.5&&Math.abs(r.dr-s)<=.5;return Ft(e.x+((a?i:r.dc)+.5)*t,e.y+((a?s:r.dr)+.5)*t)}function ra(n){const{elapsed:e,slideSec:t,waypoints:i,drain:s}=n,r=t?Math.min(1,e/t):1,a=s?Math.max(0,Math.min(1,(e-t)/s.suctionSec)):0,c=(r-Math.sin(bs*r)*.28/bs)*(i.length-1),o=Math.min(Math.floor(c),i.length-1),l=i[o],u=i[o+1]??l,h=.42*a*a,d=r<1||!s?"slide":"suction";return{r:l.r+(u.r-l.r)*(c-o)+h*(s?.exitVector.dr??0),c:l.c+(u.c-l.c)*(c-o)+h*(s?.exitVector.dc??0),horizontal:l.c!==u.c||l===u&&!!s?.exitVector.dc,progress:r,suction:a,phase:d,i:o}}function xv(n,e){const{i:t}=ra(n);for(let i=t;i<n.waypoints.length;i++){const{r:s,c:r}=n.waypoints[i];if(n.block.cells.some(a=>e.cells.some(c=>s+a.dr===e.r+c.dr&&r+a.dc===e.c+c.dc)))return!0}return!1}class yv{constructor(e,t,i){V(this,"ctx");V(this,"playLabel");V(this,"staticCache",document.createElement("canvas"));V(this,"cachedLevel",0);V(this,"boardLayer",document.createElement("canvas"));V(this,"boardKey","");V(this,"winRevealTimer",Xs);V(this,"hintStart",0);V(this,"waitStart",-1/0);V(this,"waitColor");V(this,"frost");V(this,"justCompletedAll",!1);V(this,"stage",new Z1);V(this,"vfx",new cv(()=>this.l));V(this,"slides",new Map);V(this,"spawns",new Map);V(this,"lastSlide");V(this,"totalAnimatedDrains",0);V(this,"scoreBadge");V(this,"barrels",Array.from({length:4},()=>({angle:0,kick:0,mergePulse:0})));V(this,"l");V(this,"time",0);V(this,"dpr",1);V(this,"buttons",[]);V(this,"drag");V(this,"pressed","");V(this,"selecting",!1);V(this,"rulesOpen",!1);V(this,"records",{});this.canvas=e,this.state=t,this.tutorial=i;const s=e.getContext("2d",{alpha:!1,willReadFrequently:!0});if(!s)throw new Error("2D Canvas context unavailable");this.ctx=s,this.playLabel=e.ariaLabel,this.resize()}resize(){const e=this.canvas.getBoundingClientRect();this.dpr=Math.min(window.devicePixelRatio||1,2),this.l=lv(Math.max(1,e.width),Math.max(1,e.height)),this.canvas.width=this.staticCache.width=Math.ceil(this.l.w*this.dpr),this.canvas.height=this.staticCache.height=Math.ceil(this.l.h*this.dpr),this.boardLayer.width=this.boardLayer.height=Math.ceil(this.l.size*1.22*this.dpr),this.cachedLevel=0,this.boardKey="",this.cacheScene(),this.vfx.clear(),this.stage.reset(this.state,this.l.portrait&&!this.l.sideTools)}cacheScene(){const e=this.staticCache.getContext("2d",{alpha:!1,willReadFrequently:!0});for(const h of[this.ctx,e])h.setTransform(this.dpr,0,0,this.dpr,0,0),h.lineCap=h.lineJoin="round";uv(e,this.l);const{board:t,h:i,shelf:s,toolD:r,portrait:a}=this.l,c=r*4.44;this.l.sideTools||Du(e,t.x-c/2,i-s*.59,c,s*1.1,s*.29,4);const{slots:o,step:l}=this.l,u=Bu(this.l);Du(e,u.x,u.y,u.w,u.h,l*.27,a?4:l*.095),vv(e,this.l,this.state),Gu(e,this.l,this.state,0,!0);for(const h of o)Sv(e,h,a?Math.min(l,u.h*1.63):l);this.cachedLevel=this.state.level}reset(e){this.state=e,this.slides.clear(),this.spawns.clear(),this.lastSlide=void 0,this.cachedLevel!==e.level&&this.cacheScene(),this.scoreBadge=this.frost=void 0,this.waitStart=-1/0,this.skipReveal(),this.boardKey="",this.justCompletedAll=!1,this.vfx.clear(),this.drag=void 0,this.pressed="",this.selecting=this.rulesOpen=!1,this.stage.reset(e,this.l.portrait&&!this.l.sideTools),this.barrels.forEach((t,i)=>{t.kick=t.mergePulse=0,t.angle=this.aim(i,this.l.hero)})}enabled(e){return Qh(this.state,e)}skipReveal(){this.winRevealTimer=Xs}pulseHint(){this.hintStart=this.time}waitForSlot(e){this.waitColor=e,this.waitStart=this.time}knock(e){this.frost={id:e.id,time:this.time};const t=On(e,this.blockPosition(e),this.cell),i=Math.max(95,Math.min(this.l.w-95,t.x));this.vfx.emitPopup(i,Math.max(this.l.hud+76,t.y-this.cell*.3),"FROZEN "+e.iceCount,"blue")}get stageRect(){return this.l.stageRect}isWebGLActive(){return this.stage.isWebGLActive()}adjustPitch(e){this.stage.adjustPitch(e)}get cell(){return this.l.size/this.state.cols}corner(e){const{board:t,size:i}=this.l;return Ft(t.x-i/2+e.c*this.cell,t.y-i/2+e.r*this.cell)}blockPosition(e){const t=this.slides.get(e.id),i=this.corner(this.drag?.id===e.id?this.drag:t?ra(t):e);if(this.frost?.id===e.id){const s=this.time-this.frost.time;i.x+=Math.sin(s*96)*Math.exp(-s*12)*this.cell*.12}return i}blockTarget(e){const t=On(e,this.blockPosition(e),this.cell);return{id:"tap_block:"+e.id,label:e.color+" · "+e.ammo,...t,radius:this.cell*.42}}isBlockInteractable(e){const t=this.spawns.get(e);return!t||(t.elapsed??0)>0}blockAt(e,t){if(!(this.rulesOpen||this.selecting||this.state.status!=="playing"))return this.state.blocks.find(i=>{if(!this.isBlockInteractable(i.id))return!1;const s=this.blockPosition(i);return i.cells.some(({dr:r,dc:a})=>Math.abs((e-s.x)/this.cell-a-.5)<=.5&&Math.abs((t-s.y)/this.cell-r-.5)<=.5)})}getLayoutMetrics(){const{w:e,h:t,portrait:i,hudRect:s,stageRect:r,nextRect:a,dockRect:c,boardRect:o,toolsRect:l}=this.l,u={hudRect:s,stageRect:r,nextRect:a,dockRect:c,boardRect:o,toolsRect:l};function h(f){const m=[];return f.forEach(([v,p],_)=>{for(const[M,E]of f.slice(_+1))Math.min(p.x+p.w,E.x+E.w)-Math.max(p.x,E.x)>1e-6&&Math.min(p.y+p.h,E.y+E.h)-Math.max(p.y,E.y)>1e-6&&m.push([v,M])}),m}const d=h(this.buttons.map(({id:f,x:m,y:v,w:p,h:_})=>[f,{x:m-p/2,y:v-_/2,w:p,h:_}]));return{viewportW:e,viewportH:t,portrait:i,...structuredClone(u),boardWidthRatio:o.w/e,stageHeightRatio:r.h/t,boardHeightRatio:o.h/t,overlapCount:h(Object.entries(u)).length+d.length,buttonOverlaps:d}}get sliding(){return this.slides.size>0}getSlideAnimTelemetry(){const e=this.lastSlide;return{last:e?{blockId:e.block.id,color:e.block.color,waypoints:e.waypoints.map(t=>({...t})),waypointCount:e.waypoints.length,durationMs:Math.round(e.slideSec*1e3),suctionMs:Math.round((e.drain?.suctionSec??0)*1e3),frameSampleCount:e.samples.length,samplePositions:e.samples.map(t=>({...t})),completed:e.completed}:null,active:Array.from(this.slides,([t,i])=>{const{phase:s,progress:r,suction:a,r:c,c:o}=ra(i);return{blockId:t,phase:s,progress:s==="slide"?r:a,r:c,c:o}}),spawns:Array.from(this.spawns,([t,{elapsed:i}])=>({blockId:t,waiting:i===null,progress:(i??0)/qr,durationMs:qr*1e3})),mergePulse:this.barrels.map(t=>t.mergePulse),totalAnimatedDrains:this.totalAnimatedDrains}}getControls(){return this.buttons.map(({id:e,label:t,x:i,y:s,radius:r})=>({id:e,label:t,x:i,y:s,radius:r}))}controlAt(e,t){return this.buttons.find(i=>i.round?Math.hypot(e-i.x,t-i.y)<=i.radius:Math.abs(e-i.x)<=i.w/2&&Math.abs(t-i.y)<=i.h/2)}outsideRules(e,t){const{width:i,height:s,k:r}=Hl(this.l);return Math.abs(e-this.l.modal.x)>i*r/2||Math.abs(t-this.l.modal.y)>s*r/2}outsideModal(e,t){const{modal:i,modalScale:s}=this.l;return Math.abs(e-i.x)>172*s||Math.abs(t-i.y)>168*s}aim(e,t){const i=this.l.slots[e];return Math.atan2(t.y-i.y,t.x-i.x)}effect(e,t){const{slots:i,hero:s,stageW:r,stageH:a}=this.l,c=this.state;switch(e.type){case"block_spawned":this.spawns.set(e.blockId,{event:e,elapsed:null});break;case"block_moved":case"sand_drain":{const o=t.blocks.find(h=>h.id===e.blockId),l=e.type==="sand_drain"?e:void 0;if(this.slides.delete(o.id),this.spawns.delete(o.id),l&&(this.waitStart=-1/0,this.barrels[l.slotIndex].mergePulse=l.merged?1:0,l.merged)){const h=i[l.slotIndex];this.vfx.emitCannonMerge(h.x,h.y,l.color,l.ammo)}if(!l&&!e.slideSec)break;const u={block:o,drain:l,waypoints:e.path,slideSec:e.slideSec,elapsed:0,samples:[],completed:!1};this.slides.set(o.id,u),l&&this.totalAnimatedDrains++,this.lastSlide=u;break}case"cannon_fire":{const o=this.stage.projectVoxelToScreen(e.gx,e.gy,e.gz,this.stageRect),l=i[e.slotIndex],u=this.barrels[e.slotIndex];u.kick=1,u.angle=this.aim(e.slotIndex,o);const h=(40-6*u.kick)*_o(this.l);this.vfx.emitBeam(l.x+h*Math.cos(u.angle),l.y+h*Math.sin(u.angle),o.x,o.y,e.color);break}case"voxel_shatter":{const o=this.scoreBadge,l=o&&this.time-o.time<=.18?o.points:0;this.scoreBadge={points:l+e.damagePopup,time:this.time};break}case"ice_melt":{const o=c.blocks.find(u=>u.id===e.blockId),l=On(o,this.blockPosition(o),this.cell);this.vfx.emitIceBurst(l.x,l.y);break}case"gate_unlock":{const o=ms(this.l,c,c.gates.find(l=>l.id===e.gateId));this.vfx.emitKeyBurst(o.x,o.y);break}case"level_won":this.winRevealTimer=0,this.vfx.emitVictoryBurst(s.x,s.y,r,a);break}}drawTurnHint(){const{ctx:e,l:t,time:i}=this,s=Math.min(t.stageW/300,t.stageH/350,1.3);e.save(),e.translate(t.hero.x,t.hud+t.stageH-s*(31+3*Math.sin(i*5))),e.scale(s,s),Me(e,-94,-15,188,32,16,"#AE581D"),Me(e,-94,-17,188,31,16,nt(e,-17,31,"#FFF9BA","#FFD23D"),"#C57026",1.7),Ye(e,"ROTATE TO AIM",0,-1,13.5,it,132);for(const r of[-1,1])e.save(),e.translate(r*77,-1),e.scale(r*.53,.53),Wl(e,it),e.restore();e.restore()}drawTiles(){const{l:e,state:t,cell:i}=this,s=Math.round((e.board.x-e.size*.61)*this.dpr)/this.dpr,r=Math.round((e.board.y-e.size*.61)*this.dpr)/this.dpr,a=t.blocks.filter(l=>l.id!==this.drag?.id&&l.id!==this.frost?.id&&!this.slides.has(l.id)&&!this.spawns.has(l.id)),c=t.gates.map(l=>+l.locked).join("")+"/"+a.map(l=>l.id+":"+l.r+","+l.c+","+l.iceCount).join("/");if(c!==this.boardKey){const l=this.boardLayer.getContext("2d",{willReadFrequently:!0});l.resetTransform(),l.clearRect(0,0,this.boardLayer.width,this.boardLayer.height),l.scale(this.dpr,this.dpr),l.translate(-s,-r);for(const u of a)qs(l,u,this.corner(u),i);l.lineCap=l.lineJoin="round";for(const u of t.gates)go(l,e,t,u,0);this.boardKey=c}const o=this.boardLayer.width/this.dpr;this.ctx.drawImage(this.boardLayer,s,r,o,o);for(const l of t.blocks){if(a.includes(l)||this.slides.has(l.id)||l.id===this.drag?.id)continue;const u=this.spawns.get(l.id);u?u.elapsed!==null&&u.elapsed>0&&this.drawSpawn(l,u.elapsed/qr):qs(this.ctx,l,this.blockPosition(l),i)}}drawSpawn(e,t){const{ctx:i,cell:s}=this,r=this.corner(e),a=On(e,r,s),c=1+2.70158*(t-1)**3+1.70158*(t-1)**2,o=.58+.42*c;i.save(),i.globalAlpha=Math.min(1,.3+t*3),i.beginPath();for(const{dr:l,dc:u}of e.cells)i.rect(r.x+u*s,r.y+l*s,s,s);i.clip(),i.translate(a.x,a.y-(1-c)*s*.26),i.scale(o,o),i.translate(-a.x,-a.y),qs(i,e,r,s),i.restore(),i.save(),i.globalAlpha=1-t*t,i.shadowColor="#FFA917",i.shadowBlur=s*.22,Ys(i,e,r,s,"#FFFA99",1-t),i.restore()}drawSlide(e){const{ctx:t,cell:i}=this,{block:s,elapsed:r,samples:a}=e,{r:c,c:o,progress:l,suction:u,horizontal:h,phase:d,i:f}=ra(e),m=r*1e3;a.at(-1)?.tMs!==m&&a.push({tMs:m,r:c,c:o,phase:d});const v=this.corner({r:c,c:o}),p=On(s,v,i),_=at[s.color];if(t.save(),e.waypoints.length>1){t.globalAlpha=1-u,t.beginPath();for(let R=0;R<=f;R++){const b=On(s,this.corner(e.waypoints[R]),i);t.lineTo(b.x,b.y)}t.lineTo(p.x,p.y),t.shadowColor=_.main,t.shadowBlur=i*.22,Nt(t,_.main+"59",i*.23),t.shadowBlur=0,t.setLineDash([i*.09,i*.18]),Nt(t,_.main,i*.11),Nt(t,"#FFFCDF",i*.05),t.setLineDash([])}const M=.07*Math.sin(l*Math.PI),E=(1+M)*(1-u*.94),y=(1-M*.55)*(1-u*.62);if(u&&e.drain){const{dr:R,dc:b}=e.drain.exitVector;R&&(p.y=v.y+i*(.5+R*Math.max(...s.cells.map(g=>g.dr*R)))),b&&(p.x=v.x+i*(.5+b*Math.max(...s.cells.map(g=>g.dc*b))))}t.globalAlpha=1-u*u,t.translate(p.x,p.y),t.scale(h?E:y,h?y:E),t.translate(-p.x,-p.y),qs(t,s,v,i),t.restore()}drawBoard(){const{ctx:e,state:t,l:i,drag:s,cell:r,time:a}=this,c=a-this.hintStart,o=Math.cos(c*5.2)*.5+.5,l=this.pressed==="tool:melt"?_l(t):null,u=s||l?void 0:t.hintMove;this.drawTiles();for(const g of t.gates){const S=u?.gateId===g.id||!s?.outside&&s?.gateId===g.id,C=s?.readyGateId===g.id||l&&"gateId"in l&&l.gateId===g.id;(C||S)&&go(e,i,t,g,C?1.6+o:.45+.5*o)}if(l&&"blockId"in l){const g=t.blocks.find(S=>S.id===l.blockId);Ys(e,g,this.blockPosition(g),r,"#FFED6A",1.5+o)}const h=t.blocks.find(g=>g.id===s?.id);if(s&&h){const g=at[h.color],S=new Set;for(const C of s.reachable)for(const w of h.cells){const P=C.r+w.dr,B=C.c+w.dc,L=P*t.cols+B;if(S.has(L))continue;S.add(L);const{x:N,y:k}=this.corner({r:P,c:B});Me(e,N+3,k+3,r-6,r-6,r*.12,g.main+"27",g.light+"59")}}for(const g of this.slides.values())g.block.id!==h?.id&&this.drawSlide(g);if(h){const g=this.blockPosition(h);qs(e,h,g,r),Ys(e,h,g,r,Ti,.6)}const d=t.blocks.find(g=>g.id===u?.blockId);if(!u||!d)return;const f=this.blockPosition(d),m=t.hintMove?"#FF9F24":"#FFD83A";Ys(e,d,f,r,m,o);const v=t.gates.find(g=>g.id===u.gateId),p=On(d,f,r);let _;if(v)_=ms(i,t,v);else if(t.hintMove){const{targetR:g,targetC:S}=t.hintMove,C=this.corner({r:g,c:S});_=On(d,C,r),e.save();for(const{dr:w,dc:P}of d.cells){if(d.cells.some(N=>d.r+N.dr===g+w&&d.c+N.dc===S+P))continue;const B=C.x+P*r,L=C.y+w*r;ni(e,B+3,L+3,r-6,r-6,r*.13),mr(e,"#FFDF517A","#E24928",r*(.098+o*.04)),e.setLineDash([r*.17,r*.12]),e.lineDashOffset=-c*r*.58,Nt(e,"#FFFF82",r*.063),e.setLineDash([])}e.restore()}else return;const M=_.x-p.x,E=_.y-p.y,y=r/(Math.hypot(M,E)||r),R=d.axisLock&&d.cells.length===1?.28:0,b=v?.21:.04;p.x+=(M*b-E*R)*y,p.y+=(E*b+M*R)*y,ku(e,p,_,r,c)}drawTutorial(){const{tutorial:e,ctx:t,l:i,cell:s,state:r}=this,{age:a,step:c,mechanicToast:o,celebrate:l}=e;if(!c&&!o&&!l)return;const u=(1+Math.sin(a*5))/2,h=$h(i,r);if(o||l){const S=o??"YOU GOT IT!",C=l?178:Math.min(i.w-20,446),w=h.x,P=h.y;if(t.save(),t.globalAlpha=Math.min(1,((l?1.4:Zh)-a)*4),Me(t,w-C/2,P-17,C,34,17,"#FFF5CE",Yi,2),Ye(t,S,w,P,l?16:13,it,C-20),l)for(const B of[-1,1])Ts(t,w+B*82,P,13),Rs(t,w+B*101,P-8,6+u*6,"#FFA219");return t.restore(),S}const d=this.buttons.find(S=>S.id==="ui:tutorial_skip");if(!d)return;const[f,m]=[["",""],["1 CELL = 1 SHOT · SAME COLOR STACKS!","TAP OR DRAG TO MATCHING GATE"],["NEW BLOCKS FLOW IN!","BLAST FRONT CUBES (±52°)"],["DRAG 3D TOY TO BRING","HIDDEN COLORS FORWARD!"]][c],{stageRect:v,hero:p}=i;if(t.save(),!this.drag&&!r.hintMove&&c===1){const S=js(r.level).tutorialHint,C=r.blocks.find(X=>X.id===S.blockId),w=r.gates.find(X=>X.id===S.gateId),P=this.blockPosition(C),B=On(C,P,s),L=ms(i,r,w);t.beginPath(),t.roundRect(i.board.x-i.size/2,i.board.y-i.size/2,i.size,i.size,s*.2);for(const{dr:X,dc:j}of C.cells)t.rect(P.x+j*s,P.y+X*s,s,s);t.fillStyle="rgba(74,44,42,0.22)",t.fill("evenodd"),t.shadowColor="#FFB313",t.shadowBlur=9+8*u,Ys(t,C,P,s,"#FFFF8E",u),go(t,i,r,w,.55+u),t.shadowBlur=0;const N=a%2.35,k=Math.max(0,Math.min(1,(N-.8)/1.1)),Q=k*k*(3-2*k),U=Math.min(1,N/.74),J=Ft(Math.max(L.x-s,Math.min(L.x+s,B.x)),L.y);ku(t,Ft(B.x,B.y-s*.22),J,s,a),U<1&&(t.globalAlpha=1-U,Ht(t,B.x,B.y,s*(.14+U*.52),"#FFF6A650",pt,4)),t.globalAlpha=Math.min(1,(2.35-N)*3),Nu(t,B.x+(J.x-B.x)*Q-s*.15*Math.sin(Math.PI*Q),B.y+(J.y-B.y+s*.26)*Q,Math.min(1.05,s/65)*(1-.16*Math.sin(U*Math.PI)))}else if(c===2){const S=i.slots[e.slot],C=_o(i)*(40+u*3);t.shadowColor="#FFAE14",t.shadowBlur=12;const w=i.portrait?C*.77:C;r.cannons[e.slot]&&(vn(t,S.x,S.y-2,C,w,"#FFF27917","#FFE04F",5),vn(t,S.x,S.y-2,C,w,"#FFFFFF00","#FFFDE0",2));const P=Math.min(v.w*.31,v.h*.31),B=v.y+v.h*.907;t.beginPath(),t.moveTo(p.x-P,B-P*.31),t.quadraticCurveTo(p.x,B+P*.3,p.x+P,B-P*.31),Nt(t,"#FFBC09",5+u*5),Nt(t,"#FFFECA",3);for(const L of[-1,1])Rs(t,p.x+L*P,B-P*.31,9+u*5);t.shadowBlur=0,Me(t,p.x-30,B-13,60,25,13,"#FFEA74","#BF6825",2),Ye(t,"±52°",p.x,B,14,it)}else if(c===3){const S=Math.min(v.h/240,v.w/280,2.1),C=v.y+v.h*.79,w=Math.sin(a*3.2);t.shadowColor="#FFA500",t.shadowBlur=10+8*u,mv(t,p.x,C,S),t.shadowBlur=0,Nu(t,p.x+w*55*S,C+S*(9-12*w*w),S*.73)}t.restore();const{x:_,y:M,w:E,h:y}=h,R=_-E/2;t.save(),Me(t,R,M-y/2+3,E,y,y/2,"#9B542B"),Me(t,R,M-y/2,E,y,y/2,nt(t,M-y/2,y,"#FFFDF3","#FFE1A8"),"#C7803C",2),Vl(t,R+12,M-y/2+2,E-24,y-4,5);const b=Math.min(40,y-4);Me(t,R+5,M-b/2,42,b,b/2,"#FFE075","#E59A33",1.5),Ye(t,c+"/3",R+26,M,13.5,it),Ye(t,f,_-7,M-8,13,it,E-118),Ye(t,m,_-7,M+8,12,cn,E-118),t.restore();const g=M+(this.pressed===d.id?2:0);return Me(t,d.x-28,g-15,56,30,15,"#A25B32","#7B411F",1.5),Ye(t,"SKIP",d.x,g,12.5,pt),c+"/3 · "+f+" "+m+" · SKIP"}drawSlotWait(){const{ctx:e,l:t}=this,{step:i,rail:s,portrait:r}=t,a=(this.time-this.waitStart)/mo,{x:c,y:o,w:l,h:u}=Bu(t),h=i*(.025+.025*Math.sin(Math.PI*a));e.save(),e.globalAlpha=Math.min(1,(1-a)*3),ni(e,c-h,o-h,l+h*2,u+h*2,i*.27),Nt(e,"#FF962FA8",i*.065),Nt(e,"#FFF4A9",i*.028);const d=r?t.nextRect.y-22-6*a:s.y+i*(.03-.09*a),f=Math.min(17,i*.18),m="WAIT SLOT!";return Me(e,s.x-f*4.6,d-f,f*9.2,f*2,f,"#FFF6C9","#D86D25",2),Ye(e,m,s.x,d,f,it),e.restore(),m}drawScore(){if(!this.scoreBadge)return;const{ctx:e,l:t,scoreBadge:i}=this,s=this.time-i.time;if(s>=.64)return;const r=t.portrait?Math.min(t.w*.185,76):104,a=Math.min(t.stageRect.x+t.stageW-r/2-5,t.hero.x+91*t.toyScale+r*.35),c=t.hero.y+t.toyScale*(36-58*s),o=r*(.4+Math.exp(-s*26)*.05);e.save(),e.globalAlpha=Math.min(1,(.64-s)*4),Me(e,a-r/2,c-o/2,r,o,o/2,"#FFF6C9","#D86D25",2),Ye(e,"+"+i.points,a,c,o*.58,it,r*.83),e.restore()}update(e,t,i){const{l:s}=this,r=this.state;this.state=e,this.time+=t,this.waitColor&&!gl(e,this.waitColor)&&(this.waitStart=-1/0),this.winRevealTimer=Math.min(Xs,this.winRevealTimer+t),this.stage.update(e,t,i,s.stageRect,0,this.time),this.vfx.update(t),this.frost&&this.time-this.frost.time>.24&&(this.frost=void 0);let a=0;for(const[l,u]of this.slides){const{drain:h,slideSec:d}=u,f=u.elapsed;u.elapsed+=t,h&&f<d&&u.elapsed>=d&&(this.pour(h),a++),u.elapsed>=d+(h?.suctionSec??0)&&(u.completed=!0,this.slides.delete(l))}e.cannons.forEach((l,u)=>{const h=l?.lastTargetVoxelId?this.stage.projectById(l.lastTargetVoxelId,s.stageRect):s.hero,d=this.barrels[u];d.angle=ov(d.angle,this.aim(u,h),t,24),d.kick*=Math.exp(-t*19),d.mergePulse=Math.max(0,d.mergePulse-t/av)});for(const l of i)this.effect(l,r),l.type==="sand_drain"&&!l.slideSec&&(this.pour(l),a++);const c=[];for(const[l,u]of this.spawns){if(u.elapsed===null){if([...this.slides.values()].some(h=>xv(h,u.event)))continue;u.elapsed=0;continue}if(!(t<=0)){if(u.elapsed===0){const h=e.blocks.find(f=>f.id===l),d=On(h,this.corner(h),this.cell);this.vfx.emitBlockSpawn(d.x,d.y,u.event.color),c.push(u.event)}u.elapsed+=t,u.elapsed>=qr&&this.spawns.delete(l)}}const o=e.status==="won"&&this.winRevealTimer<Xs;return this.buttons=Lu(s,e,this.selecting,o,this.justCompletedAll,this.rulesOpen,!!this.tutorial.step),{pours:a,spawns:c}}pour(e){const t=ms(this.l,this.state,this.state.gates.find(i=>i.id===e.gateId));for(const i of e.cells){const{x:s,y:r}=this.corner(i);this.vfx.emitSandStream(s+this.cell/2,r+this.cell/2,t.x,t.y,e.color,30)}}render(e,t){const{ctx:i,l:s,state:r}=this,a=this.selecting||r.status==="lost"||r.status==="won"&&this.winRevealTimer>=Xs,c=this.drawScene();this.stage.draw(i,r,s.stageRect),i.save(),i.beginPath(),i.rect(0,s.hud,s.w,s.h-s.hud),i.clip(),this.vfx.render(i),i.restore(),Mv(i,s.nextRect,r.spawnQueue),Av(i,s,r,c),r.needsRotate&&!this.tutorial.step&&this.time-this.waitStart>=mo&&this.drawTurnHint(),this.drawScore();const o=this.rulesOpen||this.selecting||r.status!=="playing"?Lu(s,{...r,status:"playing"},!1):this.buttons;pv(i,s,r,o,this.pressed,e,t);const l=this.rulesOpen?gv(i,s,this.buttons,this.pressed):a?_v(i,s,r,this.buttons,this.selecting,this.records,this.pressed,this.justCompletedAll):this.time-this.waitStart<mo?this.drawSlotWait():this.drawTutorial()??this.playLabel;this.canvas.ariaLabel!==l&&(this.canvas.ariaLabel=l)}drawScene(){const{ctx:e,l:t,state:i}=this;e.drawImage(this.staticCache,0,0,t.w,t.h);const s=i.cannons.filter(c=>c?.state==="waiting"&&!i.exposedColorCounts[c.color]).length>=3?.55+.45*Math.sin(this.time*7):0;hv(e,t,this.time);const r=i.cannons.slice();for(const c of this.slides.values()){if(!c.drain||c.drain.merged)continue;const o=c.drain.slotIndex,l=r[o];if(l?.state!=="charging"||this.barrels[o].mergePulse)continue;const u=(c.elapsed-c.slideSec)/((l.chargeDuration??.32)-c.slideSec);r[o]=u<0?null:{...l,chargeProgress:Math.min(1,u)}}Gu(e,t,{...i,cannons:r},this.time),this.drawBoard();const a=i.cannons.filter(Boolean).length>=3;return t.slots.forEach((c,o)=>{const l=r[o];if(!l){if(s){const m=t.step/100,v=c.y+m*7;vn(e,c.x,v,(41+s*3)*m,(25+s*3)*m,"#FF87512B","#F14B38",m*(3+2*s)),vn(e,c.x,v,39*m,23*m,"#FF744D","#FFF3AC",2*m),Ye(e,"1 SLOT!",c.x,v,13*m,pt,m*65,"#9E3925")}return}const{angle:u,kick:h,mergePulse:d}=this.barrels[o],f=l.state==="charging"?1-.72*Math.max(0,1-l.chargeProgress*2)**3:1;Qu(e,c.x,c.y,_o(t)*f,u,l.color,{chargeProgress:l.chargeProgress,recoil:h,ammo:l.ammo,state:l.state,crowded:a,pulseTime:this.time,mergePulse:d})}),s}}const Ev=performance.now(),An=document.getElementById("game-canvas"),Ot=new uf,xt=new xd,dn=new Md;let $e=Ot.getState();const ql="juicy-critter-jam:tutorial_v5_done",pa=new Set;function Jh(n){try{localStorage.getItem(n)==="1"&&pa.add(n)}catch{}return pa.has(n)}function Yl(n,e=!0){e?pa.add(n):pa.delete(n);try{e?localStorage.setItem(n,"1"):localStorage.removeItem(n)}catch{}}let ya=Jh(ql),Zl=!1;const yt={step:0,age:0,slot:0,mechanicToast:null,celebrate:!1},Te=new yv(An,$e,yt);function bv(){const{step:n,mechanicToast:e}=yt;return{active:!!n,step:n,stepId:["done","load","front_fire","rotate_3d"][n],completed:ya,skipped:Zl,mechanicToast:e}}function Hi(n){yt.step=n,yt.age=0,yt.celebrate=!1,yt.mechanicToast=null}function jh(){Hi($e.level===1&&!ya?1:0);const n=(e,t)=>{const i="juicy-critter-jam:v5_seen_"+e;Jh(i)||(Yl(i),yt.mechanicToast=t)};$e.blocks.some(e=>e.axisLock)?n("rail","SLIDE ALONG ARROWS! 5TH COLOR: GRAPE FOX!"):$e.blocks.some(e=>e.hasKey)?n("key","SLIDE KEY BLOCK OUT TO UNLOCK GATE!"):$e.blocks.some(e=>e.iceCount)&&n("ice","CLEAR BLOCKS TO THAW ICE COUNTDOWN!")}function Kl(n){yt.step&&(Hi(0),Zl=n,ya=!0,yt.celebrate=!n,Yl(ql))}function Rv(n,e){if(yt.age+=e,(yt.age+1e-9>=Zh||$e.moves||$e.meltsUsed)&&(yt.mechanicToast=null),yt.age>=1.4&&(yt.celebrate=!1),!!yt.step){if($e.status==="won")return Kl(!1);for(const t of n)t.type==="sand_drain"&&(yt.step===1?(yt.slot=t.slotIndex,Hi(2)):yt.step===2&&Hi(3));yt.step===2&&yt.age>=1.8&&Hi(3)}}jh();const ed="juicy-critter-jam:completed";try{const n=JSON.parse(localStorage.getItem(ed)??"[]");for(let e=1;e<=$e.maxLevels;e++){const t=Array.isArray(n)?n.includes(e)?{stars:1,bestScore:0}:null:n&&typeof n=="object"?n[e]:null;if(!t||typeof t!="object")continue;const{stars:i,bestScore:s,bestMoves:r}=t;if(typeof i=="number"&&typeof s=="number"&&Number.isInteger(i)&&i>=1&&i<=3&&Number.isSafeInteger(s)&&s>=0){const a={stars:i,bestScore:s};Te.records[e]=typeof r=="number"&&Number.isSafeInteger(r)&&r>0?{...a,bestMoves:r}:a}}}catch{}const td=[];let vo=0,dl=null;const jn={dragAttempts:0,dragSuccesses:0,dragMissteps:0,undoCount:0,totalActions:0};function Tv(){const n=[...td].sort((s,r)=>s-r),e=n.length,t=n.reduce((s,r)=>s+r,0),i=s=>{if(!e)return 0;const r=(e-1)*s,a=Math.floor(r);return n[a]+(n[Math.ceil(r)]-n[a])*(r-a)};return{...jn,firstRewardSec:dl,sampleCount:e,p50FrameMs:i(.5),p95FrameMs:i(.95),fpsEstimate:t?1e3*e/t:0,webglActive:Te.isWebGLActive(),audioUnlocked:xt.isUnlocked(),hapticsEnabled:dn.isEnabled(),muted:xt.isMuted()}}function wv(n,e,{pours:t,spawns:i}){if(!n.length&&!e&&!t&&!i.length)return;const s=[];for(const h of i)s.push("spawn"),xt.playBlockSpawn(h.ammo);let r=$e.combo,a=0,c=!1,o=!1,l=!1,u=!1;for(const h of n)switch(dl===null&&(h.type==="sand_drain"||h.type==="voxel_shatter")&&(dl=(performance.now()-Ev)/1e3),h.type){case"block_moved":case"sand_drain":h.type==="sand_drain"&&(o=!0,h.merged&&(s.push("merge"),xt.playCannonMerge(h.ammo))),h.slideSec>0&&(s.push("slide"),xt.playSlide());break;case"cannon_charged":l=!0;break;case"cannon_fire":r=h.combo,s.push(r>=4?"combo":"hit"),xt.playCannonShot(r);break;case"voxel_shatter":xt.playVoxelShatter(r);break;case"ice_melt":a++;break;case"gate_unlock":c=!0;break;case"slot_jam_warn":u=!0;break;case"level_won":{s.push("win"),xt.playWin();const d=Te.records[h.level];Te.records[h.level]={stars:Math.max(d?.stars??0,$e.starsEarned),bestScore:Math.max(d?.bestScore??0,h.score),bestMoves:Math.min(d?.bestMoves??$e.moves,$e.moves)},Te.justCompletedAll=!d&&Object.keys(Te.records).length===$e.maxLevels;try{localStorage.setItem(ed,JSON.stringify(Te.records))}catch{}break}case"level_lost":s.push("fail"),xt.playLose();break}for(let h=0;h<t;h++)s.push("charge"),xt.playSandPour(.18);a&&(s.push("ice_melt"),xt.playIceMelt(a)),c&&(s.push("unlock"),xt.playKeyUnlock(o?.08:0)),$e.status==="playing"&&(u?(s.push("warn"),xt.playSlotWarn()):l&&xt.playCannonReady()),e&&s.push("tap"),dn.triggerBatch(s)}let ft,ma=!1,Sn=0;function ai(){const n=ft?.pointer;ft?.turn&&$e.status==="playing"&&Ot.rotateTurntableBy(0),ft=void 0,Te.drag=void 0,Te.pressed="",n!==void 0&&An.hasPointerCapture(n)&&An.releasePointerCapture(n)}function ga(n=0,e=!1,t=!1,i=!1){const s=Ot.drainEvents(),r=s.filter(c=>c.type!=="block_moved"||!s.some(o=>o.type==="sand_drain"&&o.blockId===c.blockId));if(i)for(const c of r)c.type!=="block_moved"&&c.type!=="sand_drain"||(c.path=c.path.slice(-1),c.slideSec=0);$e=Ot.getState(),e&&(Te.reset($e),t?yt.step&&$e.remainingVoxels===$e.totalVoxels&&$e.cannons.every(c=>!c)&&Hi(1):jh()),(e||$e.status!=="playing"||Te.selecting)&&(Sn=0),$e.status!=="playing"&&(Te.drag||ft?.turn)&&ai(),Rv(r,n);const a=Te.update($e,n,r);wv(r,t,a)}function ws(n=!1){ga(0,n),Te.render(xt.isMuted(),dn.isEnabled())}function Qs(n){ai(),ma=!1,dn.resetCombo(),Ot.reset(n),ws(!0)}function ur(n){Te.rulesOpen!==n&&(ai(),Te.rulesOpen=n,sr=void 0,ws())}function gs(n){if(jn.totalActions++,n!=="ui:haptics"&&n!=="ui:autorotate"&&(n.startsWith("ui:")||n.startsWith("level:"))&&dn.trigger("tap"),n==="ui:rules")return ur(!0);if(n==="ui:close_rules"||n==="ui:rules_x")return ur(!1);if(n==="ui:replay_tutorial")return ya=Zl=!1,Yl(ql,!1),Qs(1);if(n.startsWith("level:"))return Qs(Number(n.slice(6)));if(n==="ui:next")return Qs($e.level===$e.maxLevels?1:$e.level+1);if(n==="ui:retry")return Qs($e.level);if(n==="ui:tutorial_skip")Kl(!0);else if(n==="ui:skip")Te.skipReveal();else if(n==="ui:levels"||n==="ui:close")Te.selecting=!Te.selecting;else if(n==="ui:mute")xt.toggleMute();else if(n==="ui:haptics")dn.toggle();else if(n==="ui:fast")ma=!0;else{const e=Ot.applyAction(n);if((n.startsWith("slide:")||n.startsWith("drain:"))&&(jn.dragAttempts++,e.accepted?jn.dragSuccesses++:jn.dragMissteps++),!e.accepted){if(n.startsWith("tap_block:")){const t=$e.blocks.find(i=>i.id===n.slice(10));t&&Ot.findDrainPath(t.id)&&nd(t)}return}return n.startsWith("tool:")&&xt.playToolUse(),n==="ui:autorotate"&&(Sn=0),n==="tool:hint"&&Te.pulseHint(),n==="tool:undo"&&(jn.undoCount++,ma=!1),ga(0,n==="tool:undo",!0,n.startsWith("slide:")||n.startsWith("drain:"))}ga()}function nd(n){gl($e,n.color)&&(Te.waitForSlot(n.color),dn.trigger("warn"))}function Cv(n,e,t){return n<0||e<0||n>t.width||e>t.height}function Ql(n){const e=An.getBoundingClientRect(),t=n.clientX-e.left,i=n.clientY-e.top;return{x:t,y:i,outside:Cv(t,i,e)}}function id(n,e){const t=Te.stageRect;return $e.status==="playing"&&!Te.selecting&&!Te.rulesOpen&&n>=t.x&&e>=t.y&&n<t.x+t.w&&e<t.y+t.h}function sd(n,e,t,i){if(!n.turn)return;const s=(e-n.x)*.011;s&&(Ot.rotateTurntableBy(s),n.turn.radians+=s,yt.step===2&&Hi(3),yt.step===3&&Math.abs(n.turn.radians)>=.175&&Kl(!1)),t!==n.y&&Te.adjustPitch((t-n.y)*.8/Te.stageRect.h);const r=Math.max(1,i-n.turn.timeMs);if(e===n.x&&t===n.y){const a=Math.max(0,r-Math.min(210,n.turn.interval));n.turn.speed*=r>280?0:Math.exp(-a/40)}else n.turn.speed+=(s*1e3/r-n.turn.speed)*(1-Math.exp(-r/40)),n.turn.interval=r;n.turn.timeMs=i,n.x=e,n.y=t}function Fv(n){if(ft?.turn)$e.autoRotateResumeIn<=n&&Ot.rotateTurntableBy(0);else if(Sn){const t=Sn*Math.exp(-5.5*n);Ot.setTurntableAngle(Ot.getTurntableAngle()+(Sn-t)/5.5),Sn=Math.abs(t)<.01?0:t}}An.addEventListener("pointerdown",n=>{if(ft||!n.isPrimary||n.button!==0)return;xt.unlock();const{x:e,y:t}=Ql(n),i=Te.controlAt(e,t);if(!i&&Te.rulesOpen){Te.outsideRules(e,t)&&gs("ui:close_rules");return}if(!i&&Te.selecting){Te.outsideModal(e,t)&&gs("ui:close");return}const s=i?void 0:Te.blockAt(e,t),r=!i&&!s&&id(e,t);if(!(i&&!Te.enabled(i.id))&&!(!i&&!r&&(!s||s.draining))){if(s?.iceCount){Te.knock(s),xt.playIceBlocked(),dn.trigger("warn");return}if(An.setPointerCapture(n.pointerId),ft={x:e,y:t,pointer:n.pointerId,block:s,button:i?.id,moved:!1,anchor:{r:s?.r??0,c:s?.c??0}},i&&(Te.pressed=i.id),r&&(Sn=0,Ot.rotateTurntableBy(0),ft.turn={timeMs:n.timeStamp,speed:0,interval:0,radians:0}),s){const a=Ot.getReachablePositions(s.id);Te.drag={id:s.id,r:s.r,c:s.c,reachable:a,gateId:Ot.findDrainPath(s.id)?.gateId}}}});function rd(n,{x:e,y:t,outside:i}){const s=Te.drag;if(!n.block||!s)return;const{block:r,anchor:a}=n;if(s.outside=i,i){n.moved=!0,s.readyGateId=void 0,s.r=a.r=r.r,s.c=a.c=r.c;return}const c=e-n.x,o=t-n.y,l=Math.hypot(c,o);if(!n.moved&&l<10)return;n.moved=!0;const u=r.c+c/Te.cell,h=r.r+o/Te.cell,d=(_,M)=>s.reachable.some(E=>E.r===_&&E.c===M);for(s.readyGateId=void 0,l<10&&(a.r=r.r,a.c=r.c),s.r=a.r,s.c=a.c;;){const _=h-a.r,M=u-a.c,E=_!==0&&d(a.r+Math.sign(_),a.c),y=M!==0&&d(a.r,a.c+Math.sign(M));if(!E&&!y)break;const R=y&&(!E||Math.abs(M)>=Math.abs(_)),b=R?M:_,g=R?"c":"r";if(Math.abs(b)<=.5){s[g]=a[g]+b;break}a[g]+=Math.sign(b),s[g]=a[g]}const f=Ot.findMatchingGateAt(r,a.r,a.c);if(s.blocked=!1,!f)return;const m=a.r!==r.r||a.c!==r.c,v={left:-c,right:c,top:-o,bottom:o}[f.side],p=f.side==="top"||f.side==="bottom"?u-a.c:h-a.r;(m||v>=10&&Math.abs(p)<=.6)&&(Cs($e,r.color)>=0?s.readyGateId=f.id:s.blocked=!0)}function fl(){jn.totalActions++,jn.dragAttempts++,jn.dragMissteps++}An.addEventListener("pointermove",n=>{const e=Ql(n),{x:t,y:i}=e;if(ft?.pointer===n.pointerId)ft.button?Te.pressed=Te.controlAt(t,i)?.id===ft.button?ft.button:"":ft.turn?sd(ft,t,i,n.timeStamp):rd(ft,e);else if(!ft&&n.pointerType==="mouse"){const s=Te.blockAt(t,i),r=Te.controlAt(t,i);An.style.cursor=r?Te.enabled(r.id)?"pointer":"default":s?.iceCount?"pointer":s||id(t,i)?"grab":"default"}});An.addEventListener("pointerup",n=>{if(ft?.pointer!==n.pointerId)return;const e=Ql(n);if(ft.turn){sd(ft,e.x,e.y,n.timeStamp);const u=ft.turn.speed;Sn=Math.abs(u)<.05?0:Math.max(-8,Math.min(8,u)),ai();return}if(e.outside){ft.block&&fl(),ai();return}rd(ft,e);const{button:t,block:i,anchor:s,moved:r}=ft,a=Te.drag?.readyGateId,c=Te.drag?.blocked,{x:o,y:l}=e;ai(),t?Te.controlAt(o,l)?.id===t&&Te.enabled(t)&&gs(t):i&&(c&&nd(i),r?a&&i.r===s.r&&i.c===s.c?gs("drain:"+i.id+":"+a+":drag"):i.r!==s.r||i.c!==s.c?gs("slide:"+i.id+":"+s.r+":"+s.c):fl():gs("tap_block:"+i.id))});for(const n of["pointercancel","lostpointercapture"])An.addEventListener(n,e=>{ft?.pointer===e.pointerId&&(ft.moved&&fl(),ai())});An.addEventListener("contextmenu",n=>n.preventDefault());function $l(){ai(),Sn=0,xt.setAutoMuted(!0),dn.setAutoSuspended(!0)}function Ea(){document.hidden||!document.hasFocus()?$l():(xt.setAutoMuted(!1),dn.setAutoSuspended(!1))}window.addEventListener("keydown",n=>{n.key==="Escape"&&Te.rulesOpen&&ur(!1)});window.addEventListener("pagehide",$l);window.addEventListener("blur",$l);window.addEventListener("focus",Ea);window.addEventListener("pageshow",Ea);let sr;document.addEventListener("visibilitychange",()=>{sr=void 0,Ea()});window.addEventListener("resize",()=>{ai(),Sn=0,Te.resize(),ws()});Ea();ws();df(Ot,Te,An,Qs,{getHapticsLog:()=>dn.getLog(),getAudioLog:()=>xt.getAudioLog(),getTelemetry:Tv,getTutorialState:bv,openRulesModal:()=>ur(!0),closeRulesModal:()=>ur(!1),setHapticsEnabled:n=>dn.setEnabled(n),setTurntableAngle:(n,e)=>{Sn=0,Ot.setTurntableAngle(n,e),ws()},setAutoRotate:n=>{Sn=0,Ot.setAutoRotate(n),ws()}});function ad(n){const e=sr===void 0?0:n-sr;e>0&&!document.hidden&&(td[vo]=e,vo=(vo+1)%120);const t=Math.min(Math.max(e/1e3,0),.05);if(sr=n,!document.hidden&&!Te.rulesOpen){if(!Te.selecting&&$e.status==="playing"){Fv(t);const i=ma&&!Te.sliding&&!$e.blocks.length&&!ft?.turn&&!$e.autoRotateResumeIn;Ot.tick(i?t*2:t)}ga(Te.selecting?0:t),Te.render(xt.isMuted(),dn.isEnabled())}requestAnimationFrame(ad)}requestAnimationFrame(ad);
