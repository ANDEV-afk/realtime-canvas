"""Render the separate CoolBoard motion preview from the supplied footage and workspace capture."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from functools import lru_cache
import numpy as np, cv2 as cv, os, math, wave, sys, io
root=Path(__file__).resolve().parents[1]
os.chdir(root)
out=root/'preview'
W,H,F=1920,1080,30
cv.setNumThreads(3)
ref=cv.VideoCapture(str(Path.home()/'Downloads/WhatsApp Video 2026-12-22 at 7.43.08 PM.mp4'))
shot=cv.imread(str(Path(os.environ['TEMP'])/'codex-clipboard-235f8eb7-13cb-478a-9170-0d7d45ce1187.png'))[101:1020].copy()
def silk(t):
 # Travelling folds of coloured light on an ink background.
 x=np.linspace(-1,1,960,dtype=np.float32)[None,:]
 y=np.linspace(-1,1,540,dtype=np.float32)[:,None]
 field=np.zeros((540,960,3),np.float32)
 field[:]=[27,8,9]
 for sign,base,rim,phase in [(1,[170,38,82],[65,167,185],0),(-1,[93,50,158],[144,146,80],2.4)]:
  u=x*sign
  v=sign*y
  a=t*.58+phase
  crest=.77-.66*u+.23*np.sin(3.6*u+a)+.14*np.sin(5.7*u-a*.72)
  d=(v-crest)/(.29+.15*np.cos(4*u+a))
  shade=np.exp(-abs(d)*1.15)*(.63+.35*np.tanh(3*d))
  flare=np.exp(-abs(d)*30)*.76+np.exp(-abs(d)*5)*.38
  fold=np.exp(-abs(d-1.1)*6)*.2
  shade*=1+.13*np.sin(28*d+3*u)
  for c in range(3):
   field[:,:,c]+=base[c]*(shade+fold)+rim[c]*flare
 field*=np.minimum(1,.42+.78*(x*x+y*y))[:,:,None]
 return cv.resize(np.clip(field,0,255).astype(np.uint8),(W,H),interpolation=cv.INTER_CUBIC)
def ease(x):
 x=max(0,min(1,x))
 return x*x*(3-2*x)
def mix(a,b,p):return cv.addWeighted(a,1-p,b,p,0)
def load(style):
 f=TTFont('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-'+style+'.woff')
 f.flavor=None
 data=io.BytesIO()
 f.save(data)
 return data.getvalue()
fonts=[load('normal'),load('italic')]
@lru_cache(96)
def typeart(text,size,style=0,color='#ffffff'):
 font=ImageFont.truetype(io.BytesIO(fonts[style]) if style<2 else 'C:/Windows/Fonts/seguisb.ttf',size)
 a,b,c,d=font.getbbox(text)
 pic=Image.new('RGBA',(c-a+16,d-b+16))
 ImageDraw.Draw(pic).text((8-a,8-b),text,font=font,fill=color)
 return cv.cvtColor(np.array(pic),cv.COLOR_RGBA2BGRA)
def place(bg,obj,x,y,opacity=1,scale=1):
 if opacity<=0 or scale<=0:return
 if scale!=1:obj=cv.resize(obj,None,fx=scale,fy=scale,interpolation=cv.INTER_LANCZOS4)
 h,w=obj.shape[:2]; x=int(x-w/2);y=int(y-h/2)
 x1,y1=max(0,x),max(0,y);x2,y2=min(bg.shape[1],x+w),min(bg.shape[0],y+h)
 if x1>=x2 or y1>=y2:return
 ob=obj[y1-y:y2-y,x1-x:x2-x]
 roi=bg[y1:y2,x1:x2,:3]
 a=ob[:,:,3:4].astype(np.float32)*(opacity/255)
 roi[:]=roi*(1-a)+ob[:,:,:3]*a
def focus(im,x,y,z):
 return cv.warpAffine(im,np.float32([[z,0,W/2-x*z],[0,z,H/2-y*z]]),(W,H),flags=cv.INTER_CUBIC,borderMode=cv.BORDER_REPLICATE)
def pointer(im,x,y,hit=0):
 x,y=int(x),int(y)
 if hit:cv.circle(im,(x,y),int(hit*58)+5,(250,172,148),max(1,int(5*(1-hit))),cv.LINE_AA)
 p=np.int32([[0,0],[3,36],[12,27],[19,42],[26,38],[19,24],[33,23]])+[x,y]
 cv.fillPoly(im,[p.astype('int32')],(15,14,23),cv.LINE_AA)
 cv.polylines(im,[p.astype('int32')],True,(255,255,255),2,cv.LINE_AA)
def rounded(w,h,r):
 mask=np.zeros((h,w),np.uint8)
 cv.rectangle(mask,(r,0),(w-r,h),255,-1);cv.rectangle(mask,(0,r),(w,h-r),255,-1)
 for x in (r,w-r-1):
  for y in (r,h-r-1):cv.circle(mask,(x,y),r,255,-1,cv.LINE_AA)
 return mask
mask=rounded(1920,969,29)
shadow=cv.GaussianBlur(cv.copyMakeBorder(mask,95,95,95,95,cv.BORDER_CONSTANT),(0,0),32)
shadow=cv.merge([np.full_like(shadow,c) for c in [47,15,9]]+[shadow])
def window(bg,board,z,y,light):
 layer=np.full((969,1920,4),246 if light else 27,np.uint8)
 layer[50:,:,:3]=board
 layer[:,:,3]=mask
 for i,c in enumerate([(93,97,252),(57,190,255),(79,198,44)]):cv.circle(layer,(31+27*i,25),8,(*c,255),-1,cv.LINE_AA)
 place(layer,typeart('CoolBoard',18,2,'#595969' if light else '#dedce7'),960,25)
 place(bg,shadow,960,y+29,.46,z)
 place(bg,layer,960,y,1,z)
 return bg
dark=shot.copy()
dark[78:821,:1650]=0
dark[:70,112:219]=0
# Recompose the light toolbar using each control's silhouette.
light=cv.cvtColor(255-cv.cvtColor(dark,cv.COLOR_BGR2GRAY),cv.COLOR_GRAY2BGR)
for x,y,w,h,r in [(1782,11,118,48,13),(1472,17,37,37,18)]:
 icon=dark[y:y+h,x:x+w]
 alpha=rounded(w,h,r)
 if w==37:
  alpha.fill(0)
  cv.circle(alpha,(18,18),17,255,-1,cv.LINE_AA)
 light[y:y+h,x:x+w]=np.where(alpha[:,:,None]>127,icon,255)
for y in [119,164,209]:
 for x in [1749,1794,1839,1884]:
  if x==1749 and y==119:continue
  cv.circle(light,(x,y),10,tuple(map(int,dark[y,x])), -1,cv.LINE_AA)
light[817:917,670:1250]=255
# Night canvas. Keep the original coloured paper and the lettering inside it.
def night(clip):
 hsv=cv.cvtColor(clip,cv.COLOR_BGR2HSV)
 sat=hsv[:,:,1]
 matte=cv.morphologyEx(cv.threshold(sat,22,255,cv.THRESH_BINARY)[1],cv.MORPH_CLOSE,np.ones((5,5),np.uint8))
 contours,_=cv.findContours(matte,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
 cv.drawContours(matte,contours,-1,255,cv.FILLED)
 matte=cv.GaussianBlur(cv.erode(matte,np.ones((3,3),np.uint8)),(5,5),.84)
 shade=cv.subtract(255,cv.cvtColor(clip,cv.COLOR_BGR2GRAY))
 shade=cv.LUT(shade,np.array([min(255,max(0,(v-12)*.29)) if v<100 else v for v in range(256)],dtype=np.uint8))
 canvas=cv.merge([shade,shade,shade])
 alpha=cv.merge([matte]*3)
 return cv.add(cv.multiply(clip,alpha,scale=1/255),cv.multiply(canvas,255-alpha,scale=1/255))
toolbar=dark[833:903,685:1235].copy()
def tools(b,pen):
 tb=toolbar.copy()
 if pen:
  tb[10:60,6:56]=[26,25,25]
  tb[10:60,6:56]=shot[843:893,691:741]
  old=tb[10:60,6:56].copy()
  pencil=tb[10:60,116:166].copy()
  white=(old.min(2)>135)
  white[:7,:]=False
  white[43:,:]=False
  tb[10:60,6:56]=[24,23,26]
  tb[10:60,6:56][white]=245
  old[white]=[242,79,111]
  old[pencil.min(2)>110]=255
  tb[10:60,116:166]=old
 rgba=cv.cvtColor(tb,cv.COLOR_BGR2BGRA);rgba[:,:,3]=rounded(550,70,24)
 place(b,rgba,960,868)
def footage(t):
 target=round(t*60)
 if ref.get(1)>target or target-ref.get(1)>6:ref.set(1,target)
 while ref.get(1)<target:ref.grab()
 ok,p=ref.read()
 if not ok:raise RuntimeError(t)
 return p
def board(t):
 bright=t<4.5
 b=(light if bright else dark).copy()
 text='Roadmap'[:max(0,int((t-2.31)*11))]
 if text:place(b,typeart(text,19,2,'#171621' if bright else '#ffffff'),168,35)
 if 2.3<t<3.15:cv.line(b,(129+len(text)*11,23),(129+len(text)*11,46),(228,169,168),2)
 if bright:
  tools(b,False)
  a=ease((t-3.06)/1.29)
  pointer(b,167+1086*a,39+300*math.sin(a*math.pi)-4*a,ease((t-4.32)/.19))
 else:
  src=11.95+min(t-4.5,4.35) if t<10 else 19.17+(t-10)
  clip=footage(src)
  top=175 if t<10 else 45
  if 7.45<t<8.85:top=round(175-56*ease((t-7.45)/.62))
  if t>14.4:top=round(45+110*ease((t-14.4)/.85))
  crop=clip[top:,:]
  if 5.65<=t<8.85:
   # Compose the closeup straight from the full-size source.
   k=ease((t-5.65)/3.2)
   scale=1.6*734/crop.shape[0]
   dx=960+(855-860-145*k)*1.6-960*scale
   dy=540+(80-419+58*ease((t-7.45)/.62))*1.6
   return night(cv.warpAffine(crop,np.float32([[scale,0,dx],[0,scale,dy]]),(W,H),flags=cv.INTER_LANCZOS4,borderValue=(255,255,255)))
  h=734;w=round(h*1920/crop.shape[0])
  x=(1710-w)//2
  patch=night(cv.resize(crop,(w,h),interpolation=cv.INTER_AREA))
  if t>14.95:
   # The clip's charcoal lettering should reverse to white, including counters.
   band=cv.resize(crop,(w,h),interpolation=cv.INTER_AREA)[int(h*.70):]
   region=patch[int(h*.70):]
   gray=cv.cvtColor(band,cv.COLOR_BGR2GRAY)
   letters=cv.inRange(band,(0,0,0),(175,175,175))
   outlines,_=cv.findContours(letters,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
   cv.drawContours(letters,outlines,-1,255,cv.FILLED)
   cv.copyTo(cv.cvtColor(255-gray,cv.COLOR_GRAY2BGR),cv.dilate(letters,np.ones((3,3),np.uint8)),region)
  for a in range(24):
   patch[:,[a,-1-a]]=patch[:,[a,-1-a]]*(a/24)
  b[80:814,x:x+w]=patch
  tools(b,t>=9.57)
  if 8.85<=t<10:
   b[477:817]=0
   a=ease((t-8.85)/.68)
   pointer(b,1100-274*a,690+178*a,ease((t-9.54)/.43))
 return b

def title(t,end):
 p=t-16 if end else t
 bg=silk(t)
 k=ease((p-.06)/.55)
 q=ease((p-.32)/.63)
 if end:
  place(bg,typeart('CoolBoard',218),960,466+45*(1-k),k,.93+.07*k)
  place(bg,typeart('Draw together.',100,1,'#d5c8ff'),960,664+64*(1-q),q)
 else:
  place(bg,typeart('A little room',161),960,393+65*(1-k),k)
  place(bg,typeart('to think big.',192,1,'#ded0ff'),960,591+70*(1-q),q)
  n=int(80*ease((p-.69)/.63))
  pts=[(670+i*8,725+int(13*((i-42)/42)**2)-i//9) for i in range(n)]
  if n>1:cv.polylines(bg,[np.int32(pts)],False,(255,153,130),6,cv.LINE_AA)
 return bg
def frame(t):
 if t<1.95:im=title(t,False)
 elif t>=16:im=title(t,True)
 elif 10<=t<13.92:
  im=night(footage(19.17+t-10))
 else:
  b=board(t)
  bg=silk(t) if t<3.18 or 4.5<=t<5.65 or t>=13.92 else None
  if t<3.18:
   k=ease((t-1.95)/.78)
   place(b,typeart('One shared canvas.',104,1,'#392763'),925,433+55*(1-k),ease((t-2.03)/.45))
   im=window(bg,b,.69+.175*k,542+595*(1-k),True)
  elif t<4.5:
   k=ease((t-3.18)/1.12)
   im=focus(b,570+k*694,159,2.32)
   place(im,typeart('After dark.',125,1,'#261846'),960,574+40*(1-k),ease((t-3.2)/.36))
  elif t<5.65:
   im=window(bg,b,.862+.04*ease((t-4.5)/1.15),540,False)
  elif t<8.85:
   k=ease((t-5.65)/3.2)
   im=b
  elif t<10:
   k=ease((t-8.85)/.77)
   im=focus(b,1050-194*k,740,2.82)
   place(im,typeart('Pick up the pen.',136,1,'#eeeaff'),960,354+60*(1-k),ease((t-8.85)/.4))
  else:
   k=ease((t-13.92)/1.85)
   im=window(bg,b,.96-.13*k,545,False)
 if 4.24<t<4.5:
  radius=int(1630*ease((t-4.24)/.26))
  mask=np.zeros((H,W),np.uint8)
  cv.circle(mask,(955,255),radius,255,-1,cv.LINE_AA)
  reveal=focus(dark,570+k*694,159,2.32)
  place(reveal,typeart('After dark.',125,1,'#e5d9ff'),960,574)
  cv.copyTo(reveal,mask,im)
  cv.circle(im,(955,255),radius,(245,184,147),6,cv.LINE_AA)
 for cut in [1.95,9.99,16]:
  u=(t-cut)/.28
  if abs(u)<1:
   strength=(1-abs(u))**2
   im=cv.convertScaleAbs(im,alpha=1-.44*strength,beta=204*strength)
   x=np.arange(W)
   glow=np.exp(-((x-W*(.5+u))**2)/145000)*(1-abs(u))
   im=cv.add(im,np.broadcast_to((glow[:,None]*[177,119,100]).astype('uint8'),im.shape))
 for cut in [3.18,4.5,5.65,8.85,13.92]:
  if abs(cut-t)<.13:im=cv.blur(im,(1+int(64*ease(1-abs(cut-t)/.13)),1))
 return im
def effects():
 rate=48000
 rng=np.random.default_rng(77)
 a=np.zeros((rate*19,2))
 def add(at,signal,pan):
  i=round(at*rate)
  a[i:i+len(signal)]+=signal[:,None]*np.sqrt(np.column_stack((1-pan,1+pan))*.5)
 def pop(at,hz,v=.16,pan=0,d=.25):
  x=np.arange(int(d*rate))/rate
  phase=2*np.pi*hz*(x+.005*(1-np.exp(-x*110)))
  add(at,v*(1-np.exp(-x*1200))*np.exp(-x*6/d)*(np.sin(phase)+.18*np.sin(phase*2.04)),pan)
 def motion(at,d,v,l,r,width=22):
  x=np.arange(round(rate*d))/rate
  air=np.convolve(rng.normal(size=len(x)),np.hanning(width)/np.sqrt(width),'same')
  add(at,v*air*np.sin(np.pi*x/d)**2,np.linspace(l,r,len(x)))
 # Type reveals, moving window, keystrokes and theme switch.
 for t,h,v in [(.09,490,.13),(.37,725,.11),(1.99,154,.22),(2.29,638,.12),(4.25,298,.20),(4.53,112,.31),(5.68,525,.12),(8.92,234,.16),(9.57,697,.17),(10,135,.22),(13.94,183,.19),(16.10,159,.22),(16.36,843,.10)]:
  pop(t,h,v,d=.43)
  pop(t+.012,h*.51,v*.64,d=.18)
 for i in range(7):
  pop(2.4+i/11,336+rng.uniform(-45,50),.093,-.52,.062)
  motion(2.4+i/11,.022,.036,-.52,-.52,5)
 for at,d,l,r in [(.69,.62,-.4,.4),(1.68,.62,-.7,.4),(3.1,1.12,-.8,.64),(4.22,.49,.66,-.46),(5.4,.44,0,.64),(5.91,.95,.42,.05),(7.05,.45,0,.38),(8,.78,.46,-.14),(8.74,.4,-.3,.3),(9.79,.37,.4,-.3),(13.7,.59,.52,-.4),(15.71,.63,-.55,.4)]:
  motion(at,d,.065,l,r,58)
 for at,pan in [(5.56,.26),(6.93,-.15),(8.01,.37),(8.69,.04),(9.58,-.18),(13.36,.33),(15.27,-.4)]:
  pop(at,722,.11,pan,.105);pop(at+.047,442,.14,pan,.20)
 # Pan the pencil texture across both strokes, following the footage.
 for at,d,l,r in [(10.03,1.18,-.19,.15),(11.17,1.15,.15,.33),(12.3,1,.33,.5),(13.68,.8,.3,-.18),(14.48,.86,-.18,-.52)]:
  motion(at,d,.028,l,r,7)
  for j in range(5):motion(at+j*d/5,d/5,.018,l,r,13)
 for at in [10.04,13.71]:pop(at,385,.13,-.12,.084)
 motion(16.3,1.47,.023,-.45,.45,81)
 pop(16.48,1150,.075,.24,1.42)
 a=np.tanh(4*a)
 with wave.open(str(out/'launch-sfx.wav'),'wb') as f:
  f.setparams((2,2,rate,0,'NONE','NONE'));f.writeframes((a/np.max(np.abs(a))*25200).astype('<i2').tobytes())
if __name__=='__main__':
 if 'render' in sys.argv:
  import subprocess
  effects()
  encoder=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24','-video_size','1920x1080','-framerate','30','-i','pipe:0','-i',str(out/'launch-sfx.wav'),'-c:v','libx264','-threads','4','-crf','13','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',str(out/'CoolBoard-Silk.mp4')],stdin=subprocess.PIPE)
  for i in range(19*F):
   pic=frame(i/F)
   encoder.stdin.write(cv.addWeighted(pic,1.32,cv.GaussianBlur(pic,(5,5),1.2),-.32,0).tobytes())
   if i%90==0:print(i,flush=True)
  encoder.stdin.close()
  sys.exit(encoder.wait())
 else:
  effects()
  tiles=[cv.resize(frame(t),(480,270),interpolation=cv.INTER_AREA) for t in (1.4,2.98,4.3,5.2,6.5,8.3,9.75,11.5,12.9,14.2,15.7,17.7)]
  cv.imwrite(str(out/'review.jpg'),np.vstack([np.hstack(tiles[i:i+3]) for i in range(0,12,3)]))

