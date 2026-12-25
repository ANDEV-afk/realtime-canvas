
const sharp=require('sharp'),{spawn}=require('child_process'),fs=require('fs')
process.chdir(__dirname)
const fps=30,duration=20, rate=48000
const sound=new Float32Array(rate*duration)
let seed=123
function fx(at,len,hz,end,volume,noise=0){
 let phase=0,last=0
 for(let i=0;i<len*rate;i++){
  const u=i/(len*rate)
  phase+=Math.PI*2*(hz+(end-hz)*u)/rate
  seed=seed*16807%2147483647
  last=.78*last+.22*(seed/1073741824-1)
  sound[Math.round(at*rate)+i]+=volume*Math.min(1,u*30)*(1-u)**3*(Math.sin(phase)*(1-noise)+last*noise*3)
 }
}
for(const a of [.1,2.4,5.42,8.3,9.1,9.9,13.52,14.6,16.9,17.75]){fx(a,.29,350,940,.16);fx(a,.12,180,65,.26)}
for(const a of [1.93,4.97,6.8,10.6,15.95,17.15])fx(a,.82,260,45,.18,.84)
for(let i=0;i<37;i++)fx(11.13+i*.059,.095,600,200,.042,1)
fx(14.64,.46,1180,1100,.088);fx(17.8,1.1,820,795,.084)
fs.writeFileSync('effects.f32',Buffer.from(sound.buffer))
const enc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',String(fps),'-i','-','-f','f32le','-ar',String(rate),'-ac','1','-i','effects.f32','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart','CoolBoard-launch.mp4'],{stdio:['pipe','inherit','inherit']})
enc.on('exit',code=>{fs.unlinkSync('effects.f32');process.exitCode=code})
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),sin=Math.sin
const rect=(x,y,w,h,r,c,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const path=(d,c,w=3,f='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linejoin="round" stroke-linecap="round"/>`
const label=(x,y,str,size,c='#19172b',align='middle',italic=false,weight=600)=>`<text x="${x}" y="${y}" text-anchor="${align}" font-family="${italic?'Georgia':'Segoe UI'}" font-style="${italic?'italic':'normal'}" font-weight="${italic?400:weight}" font-size="${size}" fill="${c}">${str}</text>`
const group=(x,y,s,a,body,opacity=1)=>`<g opacity="${opacity}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`
const defs=`<defs><linearGradient id="face" x2=".3" y2="1"><stop stop-color="#d6b9ff"/><stop offset=".2" stop-color="#906aff"/><stop offset="1" stop-color="#4821dd"/></linearGradient><radialGradient id="hand" cx=".34" cy=".2" r=".85"><stop stop-color="#fff"/><stop offset=".48" stop-color="#ac99ff"/><stop offset="1" stop-color="#5433cd"/></radialGradient><radialGradient id="glow"><stop stop-color="#875bff" stop-opacity=".58"/><stop offset="1" stop-color="#4527a8" stop-opacity="0"/></radialGradient><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">${dot(12,12,1.1,'#85859a68')}</pattern></defs>`
function pal(t,x,y,s,angle,lx=-92,ly=12,rx=92,ry=5,pen=false){
 let fig=''
 for(const [side,X,Y] of [[-1,lx,ly],[1,rx,ry]]){
 const arm=`M${side*54} 12 Q${side*83} 46 ${X} ${Y}`
 fig+=path(arm,'#382197',10)+path(arm,'#9871ff',5)
 }
 fig+=rect(-59,-44,126,104,17,'#34129f')+rect(-63,-51,126,104,16,'url(#face)','#dbbaff')+rect(-53,-44,101,5,3,'#ffffffbd')
 for(const side of [-1,1]){
 const X=side*26+3*sin(t*3)
 fig+=path(`M${X-6} -17 q6 -5 12 0`,'#332071',3)+rect(X-9,13,18,6,3,'#ff9bc5')
 fig+=t%2.6<.13||t>17.6?path(`M${X-6} 1 q6 -10 12 0`,'#1b113c',4):rect(X-6,-9,12,18,6,'#160d38')+dot(X-2,-5,2.5,'white')
 }
 fig+=path('M-11 12 Q0 15 11 12 C10 31 -10 31 -11 12','#2a134f',2,'#2a134f')+path('M-5 21Q0 17 5 21','#ff91be',3)
 if(pen)fig+=group(lx,ly,1,31,rect(-7,-69,14,111,3,'#ffb82e','#b57417')+rect(-6,-71,12,12,3,'#ff767c')+path('M-7 42L0 61L7 42Z','#edc691',1,'#ffe5b7')+path('M-2 56L0 61L2 56Z','#242032',1,'#242032'))
 for(const [X,Y] of [[lx,ly],[rx,ry]])fig+=rect(X-14,Y-11,28,23,11,'url(#hand)','#5831d4')
 return group(x,y,s,angle,fig)
}

const stars=Array.from({length:94},(_,i)=>dot(i*317%1280,i*i*73%720,i%3*.54+.45,'#e5e0ff90')).join('')
const bg=rect(0,0,1280,720,0,'#100e20')+rect(20,0,1240,830,0,'url(#glow)')+stars
function frame(t){
 const e=(a,d=.6)=>ease((t-a)/d)
 let scene=bg
 if(t<2.45||t>=17.45){
 const end=t>10,v=end?t-17.45:t
 const k=ease(v/.49)
 scene+=group(640,355,.88+.12*k,0,pal(t,0,-112+10*sin(t*4),1.44,6*sin(t*4),-92,-31+30*sin(10*t),90,-22+30*sin(t*7))+
 label(0,67+36*(1-k),end?'CoolBoard':'From a spark',94,'white')+
 label(0,153+45*(1-k),end?'Better together.':'to a shared plan.',74,'#d0bcff','middle',true),k)
 }else{
 const light=t>=5.45,ink=light?'#212031':'#faf9ff',panel=light?'#f6f6fa':'#1e1d26',paper=light?'#fff':'#0c0c10',muted=light?'#646277':'#c8c5d4'
 let ui=rect(0,0,1120,576,20,paper,'#85819a')+rect(177,57,940,515,14,'url(#grid)')+rect(0,0,176,576,19,panel)+rect(149,0,27,576,0,panel)
 ui+=path('M18 37L28 14L38 37L28 31Z','#987aff',2,'#6748ed')+label(46,33,'CoolBoard',20,ink,'start')
 ;['Studio','All boards','Settings','Boards','Launch plan','Design sprint','Research'].forEach((v,i)=>{
 const y=[83,132,168,232,273,310,347][i]
 if(i===4)ui+=rect(9,y-24,158,35,9,'#926fff35')
 ui+=rect(22,y-12,12,12,3,'none',['#9666fc',muted,muted,muted,'#9576ff','#f88d59','#45b6ae'][i])+label(46,y,v,14,i===4?'#906cfe':ink,'start')
 })
 ui+=rect(13,508,150,41,11,'#704dee')+label(88,534,'+   Create board',15,'white')
 ui+=label(199,35,'Launch plan',18,ink,'start')+label(361,34,'Page 1    ⌄',14,muted)+label(764,36,light?'☾':'☀',24,ink)+dot(815,29,16,'#7285ff')+label(815,34,'A',14,'white')+label(863,34,'online',14,muted)+label(953,34,'Versions',15,ink)+rect(1011,11,94,36,11,'#7351f4')+label(1058,34,'Share',15,'white')
 ui+=rect(1001,77,101,158,14,panel,'#89889d45')
 ;[ink,'#9797ae','#b657dd','#517bf6','#56bbff','#ffae2c','#169a78','#4eca76','#ff5858'].forEach((c,i)=>ui+=dot(1022+i%3*29,100+Math.floor(i/3)*29,8,c))
 ui+=path('M1018 185H1086','#936dfa',3)+dot(1073,185,6,ink)+label(1051,218,'S   M   L',14,ink)
 ui+=rect(463,504,357,52,15,panel,'#86849455')+rect(t>10.7&&t<13.5?558:470,511,38,38,10,'#7351f4')
 ;['M-8 -10L9 1L1 3L-3 11Z','M-8 0V-6M-4 1V-10M0 1V-10M4 2V-7M8 -4V6Q0 17 -9 4','M-9 9L-7 3L5 -9L9 -5L-4 8Z','M-8 9L8 -7H-2M8 -7V3','M-8 -8H8M0 -8V9','M-9 -9H9V3L3 9H-9ZM3 9V3H9','M-9 8L-2 -3L3 2L6 -1L10 8Z','M-8 -8H8V8H-8Z'].forEach((d,i)=>ui+=group(489+i*44,530,1,0,path(d,((t>10.7&&t<13.5)?2:0)===i?'white':ink,2)))
 const title=t<5.45?'Meet your workspace.':t<7.5?'Switch the light.':t<10.7?'Drop in ideas.':t<14?'Connect the dots.':'Bring the team in.'
 let x=425+300*e(3.1,1.9),y=311-163*e(3.1,1.9)+5*sin(t*4),s=1.15,reach=e(4.75,.7)-e(5.6,.48)
 if(t>6.1){
 const p=e(6.1,2),q=e(8.2,.89),r=e(9.1,.8)
 x=725-306*p+237*q+223*r;y=148+10*p-30*q+47*r-42*sin(Math.PI*(q+r))
 }
 for(let i=0;i<3;i++){
 const a=[8.14,9.03,9.84][i],k=e(a,.38)
 if(k)ui+=group([367,604,827][i],[257,227,274][i]-50*(1-k),k+.11*sin(Math.PI*k),[-6,3,-4][i],rect(-79,-48,158,102,6,'#21163819')+rect(-79,-54,158,102,6,['#ffe69e','#c8baff','#9ce9d4'][i])+label(-61,-26,'0'+(i+1),14,'#49375f','start')+label(0,13,['Sketch','Prototype','Launch'][i],23))
 }
 const u=e(11.12,2.1),curve=v=>[302+551*v,401-47*sin(v*6.28)-40*v]
 if(u>0){
 const pts=Array.from({length:101},(_,i)=>curve(u*i/100).join(' ')).join(' L')
 ui+=path('M'+pts,'#7045ef',5)
 if(u>.98)ui+=path('M831 359L853 361L848 382','#7045ef',5)
 }
 if(t>10.05){
 let [px,py]=curve(u),k=e(10.05,1),out=e(13.28,.8)
 x=879+(px+109-879)*k-53*out;y=175+(py-57-175)*k+34*out;s=1.15-.25*k
 }
 const pen=t>=10.76&&t<13.5
 ui+=pal(t,x,y,s,pen?0:5*sin(t*4)*(1-reach),-90,pen?11:9+15*sin(t*7),90-54*reach,10-114*reach,pen)
 if(t>13.48){
 const k=e(13.48,1),cx=240+456*k,cy=480-174*k
 ui+=group(cx,cy,1,0,path('M0 0L9 25L14 14L26 10Z','white',1.5,'#ec663a')+rect(15,18,62,29,12,'#ec663a')+label(46,38,'Mia',15,'white'))
 const b=e(14.59,.35)
 ui+=group(599,399,b,0,rect(-129,-31,258,69,18,'#38297222')+rect(-129,-36,258,68,18,'#22202c')+dot(-96,-2,17,'#fc8352')+label(-96,4,'M',16,'white')+label(16,5,'Ready to ship!',20,'white')+path('M89 -2l5 5 10 -11','#72eabd',3))
 }
 const zoom=1+.105*e(3.45,1.33)-.105*e(5.72,1.5)+.055*e(7.5,1)-.055*e(15.4,1.3)
 const enter=e(2.45,.7),sz=(.84+.16*enter)*zoom
 scene+=group(640-560*sz-45*(zoom-1),382-288*sz+120*(zoom-1)+70*(1-enter),sz,0,ui,enter)
 scene+=label(640,52,title,36,'white','middle',true)
 if(t>5.32&&t<5.76)scene+=dot(859,103,125*(t-5.32),'#cab3ff55')
 }
 for(const a of [2.45,17.45])if(Math.abs(t-a)<.39)scene+=dot(640,360,800*ease(1-Math.abs(t-a)/.39),'#eeeaff')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">${defs}${scene}</svg>`
}
async function run(){
 for(let i=0;i<fps*duration;i+=4){
 const frames=await Promise.all([0,1,2,3].map(j=>sharp(Buffer.from(frame((i+j)/fps))).removeAlpha().raw().toBuffer()))
 for(const buf of frames)if(!enc.stdin.write(buf))await new Promise(done=>enc.stdin.once('drain',done))
 }
 enc.stdin.end()
}
run().catch(err=>{console.error(err);enc.stdin.end()})

