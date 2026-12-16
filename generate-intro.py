from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,math,random,wave,subprocess
from pathlib import Path
W,H=720,1280; FPS=24; DUR=5; N=FPS*DUR
p=Path(__file__).resolve().parents[1]
# Original abstract motion graphics over the approved LifeUndo icon.
# No network assets, sampled commercial recordings, or copied animations.
y,x=np.mgrid[0:H,0:W];X=x/W;Y=y/H
def glow(cx,cy,sx,sy):return np.exp(-(((X-cx)/sx)**2+((Y-cy)/sy)**2)*1.9)
g1=glow(.49,.35,.6,.36);g2=glow(.08,.78,.55,.5);g3=glow(.95,.14,.45,.4)
arr=np.zeros((H,W,3),float)+[5,9,22]
arr+=g1[...,None]*[4,38,51]+g2[...,None]*[12,9,42]+g3[...,None]*[14,11,37]
arr=np.clip(arr,0,255).astype('uint8')
base=Image.fromarray(arr,'RGB').convert('RGBA')
# Sparse fine grid and horizon elements.
grid=Image.new('RGBA',(W,H));dg=ImageDraw.Draw(grid)
for g in range(0,W,54):dg.line((g,0,g,H),fill=(103,181,202,7),width=1)
for g in range(0,H,54):dg.line((0,g,W,g),fill=(103,181,202,7),width=1)
base.alpha_composite(grid)
icon=Image.open(p/'icon-512.png').convert('RGBA')
font_path='/usr/share/fonts/truetype/artifacts/manrope/Manrope_700Bold.ttf'
font_regular='/usr/share/fonts/truetype/artifacts/manrope/Manrope_400Regular.ttf'
title=ImageFont.truetype(font_path,82)
subtitle=ImageFont.truetype(font_regular,31)
rng=random.Random(122)
particles=[(rng.uniform(32,W-32),rng.uniform(160,H-160),rng.uniform(.75,2.2),rng.uniform(0,6.28),rng.random()) for _ in range(48)]
def ease(v):v=max(0,min(1,v));return v*v*(3-2*v)
def mix(a,b,u):return a+(b-a)*u
def rounded_tile(s):
 im=icon.resize((s,s),Image.Resampling.LANCZOS)
 mask=Image.new('L',(s,s));ImageDraw.Draw(mask).rounded_rectangle((0,0,s-1,s-1),radius=int(s*.215),fill=255)
 im.putalpha(mask)
 return im
def ftext(draw,pos,txt,font,fill):
 draw.text(pos,txt,font=font,fill=fill,anchor='mm')
# Build one frame, including gradients, original moving orbital arcs and emblem reveal.
def frame(t):
 im=base.copy()
 layer=Image.new('RGBA',(W,H))
 d=ImageDraw.Draw(layer)
 cy=510; cx=360
 pulse=.5+.5*math.sin(t*1.2)
 arrival=ease(t/.9)
 for px,py,r,phase,rnd in particles:
  q=(.45+.25*math.sin(t*1.5+phase))*arrival
  xx=px+math.sin(t*.6+phase)*10;yy=py+math.cos(t*.48+phase)*12
  d.ellipse((xx-r,yy-r,xx+r,yy+r),fill=(90,225,221,int(100*q)))
 # Soft sweeping radial lines: structural, not flashy.
 for radius,width,alpha in [(176,1,78),(208,2,115),(243,1,49),(276,1,25)]:
  rr=radius*(.88+.12*ease(t/1.5))
  box=(cx-rr,cy-rr,cx+rr,cy+rr)
  d.ellipse(box,outline=(62,158,185,int(alpha*arrival)),width=width)
 arc0=(-80+t*55)%360
 for radius,offset,span,width,color in [(207,0,125,6,(77,239,220)),(243,104,78,3,(115,128,247)),(176,202,66,4,(61,221,210))]:
  r=radius*(.88+.12*ease(t/1.5));box=(cx-r,cy-r,cx+r,cy+r)
  d.arc(box,start=arc0+offset,end=arc0+offset+span,fill=(*color,int(218*arrival)),width=width)
  ang=math.radians(arc0+offset+span);xx=cx+r*math.cos(ang);yy=cy+r*math.sin(ang)
  d.ellipse((xx-4,yy-4,xx+4,yy+4),fill=(*color,int(230*arrival)))
 im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(10)))
 im.alpha_composite(layer)
 # Approved icon on a rounded glass-like tile.
 k=ease((t-.25)/1.0);S=max(2,int(252*(.82+.18*k)))
 px=(W-S)//2;py=int(cy-S/2+20*(1-k))
 halo=Image.new('RGBA',(W,H));hd=ImageDraw.Draw(halo)
 hd.rounded_rectangle((px-11,py-11,px+S+11,py+S+11),radius=int(S*.23),fill=(44,231,204,int(95*k)))
 im.alpha_composite(halo.filter(ImageFilter.GaussianBlur(27)))
 tile=rounded_tile(S)
 tile.putalpha(tile.getchannel('A').point(lambda z:int(z*k)))
 im.alpha_composite(tile,(px,py))
 # thin rim around the tile
 layer=Image.new('RGBA',(W,H));d=ImageDraw.Draw(layer)
 d.rounded_rectangle((px,py,px+S-1,py+S-1),radius=int(S*.215),outline=(198,255,243,int(160*k)),width=2)
 # Wordmark: original approved brand name, separate white and teal for readability.
 q=ease((t-1.15)/.95);ty=int(822+23*(1-q))
 a=title.getlength('Life');b=title.getlength('Undo');start=(W-a-b)/2
 d.text((start,ty),'Life',font=title,fill=(246,250,255,int(255*q)),anchor='lm',stroke_width=0)
 d.text((start+a,ty),'Undo',font=title,fill=(119,250,220,int(255*q)),anchor='lm',stroke_width=0)
 r=ease((t-2.1)/.8)
 ftext(d,(360,900),'Life happens.',subtitle,(201,222,235,int(255*r)))
 ftext(d,(360,940),'Undo what you can.',subtitle,(130,243,221,int(255*r)))
 # small teal line representing forward motion.
 linew=88*ease((t-2.55)/.85)
 d.rounded_rectangle((cx-linew/2,987,cx+linew/2,991),radius=2,fill=(92,237,212,int(200*r)))
 im.alpha_composite(layer)
 return im.convert('RGB')
# Generate the original synthesized sound: a warm, quiet swoosh plus ascending chime.
sr=48000;tt=np.arange(int(sr*DUR))/sr;aud=np.zeros(len(tt));rgen=np.random.default_rng(41)
def tone(start,freq,duration,volume):
 z=tt-start;valid=(z>=0)&(z<duration);u=z[valid]
 env=np.minimum(1,u/.045)*np.exp(-u*3.9)*np.minimum(1,(duration-u)/.2)
 aud[valid]+=volume*env*(np.sin(2*np.pi*freq*u)+.15*np.sin(2*np.pi*freq*2*u)+.045*np.sin(2*np.pi*freq*3*u))
z=tt;sw=(np.sin(np.pi*np.clip((z-.08)/1.6,0,1))**2)
noise=rgen.normal(0,1,len(tt));noise=np.convolve(noise,np.ones(35)/35,mode='same')
aud+=.065*sw*noise+.038*sw*np.sin(2*np.pi*(92*z+43*z*z))
for start,fr,dur,amp in [(.95,329.628,1.3,.095),(1.32,493.883,1.5,.085),(1.7,659.255,1.9,.11),(2.23,783.991,1.75,.065),(2.64,987.767,1.15,.03)]:
 tone(start,fr,dur,amp)
aud*=np.minimum(1,tt/.04)*np.minimum(1,(DUR-tt)/.5)
peak=np.max(np.abs(aud));aud*=.42/max(.42,peak)
stereo=np.stack([aud,aud],axis=1)
with wave.open('/tmp/lifeundo-chime.wav','w') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((stereo*32767).astype('<i2').tobytes())
mp=p/'launch-intro.mp4'
args=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i','/tmp/lifeundo-chime.wav','-c:v','libx264','-preset','fast','-crf','21','-threads','4','-pix_fmt','yuv420p','-profile:v','main','-c:a','aac','-b:a','96k','-af','volume=9dB','-movflags','+faststart','-t',str(DUR),str(mp)]
proc=subprocess.Popen(args,stdin=subprocess.PIPE)
for i in range(N):
 im=frame(i/FPS)
 if i in [24,82,119]:im.save('/tmp/lifeundo-intro-frame-'+str(i)+'.png')
 proc.stdin.write(im.tobytes())
proc.stdin.close();assert proc.wait()==0
frame(4.75).save(p/'launch-poster.jpg',quality=85,optimize=True)
print('Created intro',mp.stat().st_size)
