#!/usr/bin/env python3
"""Procedurally generates ALL binary assets (no third-party media): textures, ambient audio loops, logo and launcher icons.
Deterministic (fixed seeds). Requires numpy + Pillow.   usage: python3 scripts/gen-assets.py"""
import os, wave, numpy as np
from PIL import Image, ImageDraw, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W=os.path.join(R,'web','assets'); AND=os.path.join(R,'android','app','src','main','res')
for d in ('tex','audio','ui'): os.makedirs(os.path.join(W,d),exist_ok=True)
rng=np.random.default_rng(20261211)
# ------------------------------------------------------------ textures (tileable, periodic noise)
def pnoise(n,scale):
    f=np.fft.fft2(rng.standard_normal((n,n)));y,x=np.meshgrid(np.fft.fftfreq(n),np.fft.fftfreq(n),indexing='ij')
    k=np.exp(-(x*x+y*y)*(scale*scale)/2);a=np.real(np.fft.ifft2(f*k));a-=a.min();return a/a.max()
def fbm(n,octs):
    t=np.zeros((n,n));s=0;w=1
    for sc in octs: t+=pnoise(n,sc)*w;s+=w;w*=.55
    return t/s
def save_tex(name,rgb):
    Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save(os.path.join(W,'tex',name+'.png'),optimize=True)
n=512
g=fbm(n,[60,25,10,4]);fine=rng.random((n,n))*.15
save_tex('grass',np.stack([200+55*g-fine*60,225+30*g-fine*40,170+40*g-fine*60],-1))
sd=fbm(n,[70,30,12,3]);rip=.5+.5*np.sin((np.arange(n)[None,:]*np.pi*2/64)+sd*6)
save_tex('sand',np.stack([232+20*sd-12*rip,222+20*sd-12*rip,190+20*sd-14*rip],-1)) 
sn=fbm(n,[80,30,8]);save_tex('snow',np.stack([238+14*sn,244+10*sn,252+3*sn],-1))
so=fbm(n,[40,16,6,2]);sp=(rng.random((n,n))>.985)*60
save_tex('soil',np.stack([170+70*so-sp,150+60*so-sp,120+50*so-sp],-1))
wa=fbm(n,[30,14,6]);ca=np.abs(np.sin(wa*14))**6
save_tex('water',np.stack([120+60*wa+80*ca,190+40*wa+60*ca,235+15*wa+20*ca],-1))
# ------------------------------------------------------------ audio (22.05 kHz mono 16-bit)
SR=22050
def write(name,x):
    x=x/ (np.max(np.abs(x))+1e-9)*.85;pcm=(x*32767).astype('<i2')
    with wave.open(os.path.join(W,'audio',name+'.wav'),'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(pcm.tobytes())
def loop(x,N,X=SR):   # seamless loop by crossfading tail into head
    x=x[:N+X].copy();fi=np.linspace(0,1,X);x[:X]=x[:X]*fi+x[N:N+X]*(1-fi);return x[:N]
def lp(x,fc):  # one-pole low-pass
    a=np.exp(-2*np.pi*fc/SR);y=np.zeros_like(x);s=0
    for i in range(len(x)): s=a*s+(1-a)*x[i];y[i]=s
    return y
def noise(N):return rng.standard_normal(N)
def fftfilt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F[(f<lo)|(f>hi)]=0;return np.fft.irfft(F,len(x))
def env(N,a,d):
    e=np.ones(N);na=int(a*SR);nd=int(d*SR);e[:na]=np.linspace(0,1,na);e[-nd:]=np.linspace(1,0,nd);return e
def put(buf,s,pos):
    i=int(pos*SR);j=min(len(buf),i+len(s));
    if i<len(buf):buf[i:j]+=s[:j-i]
t=lambda d:np.arange(int(d*SR))/SR
# birds
N=16*SR;b=np.zeros(N+SR)
for k in range(46):
    pos=rng.uniform(0,16);kind=rng.integers(0,3);d=rng.uniform(.07,.2);tt=t(d)
    if kind==0:f=rng.uniform(2600,4200)+rng.uniform(600,1500)*tt/d;ph=2*np.pi*np.cumsum(f)/SR;s=np.sin(ph)
    elif kind==1:f=rng.uniform(3000,4500)-rng.uniform(800,1800)*tt/d+250*np.sin(2*np.pi*35*tt);ph=2*np.pi*np.cumsum(f)/SR;s=np.sin(ph)
    else:f=rng.uniform(1900,2600)+300*np.sin(2*np.pi*22*tt);s=np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR)
    for r in range(rng.integers(1,4)):put(b,s*env(len(s),.01,.04)*rng.uniform(.3,1),pos+r*(d+.05))
write('birds',loop(b+.01*noise(len(b)),N))
# wind
N=14*SR;w=fftfilt(noise(N+SR),60,900);m=.5+.5*np.sin(2*np.pi*t(15)[:N+SR]/7+1)*(.6+.4*np.sin(2*np.pi*t(15)[:N+SR]/3.1));write('wind',loop(lp(w,500)*m,N))
# rain
N=12*SR;r=fftfilt(noise(N+SR),1500,9000)*.5;dr=np.zeros(N+SR)
for k in range(900):
    i=rng.integers(0,N+SR-300);dr[i:i+200]+=np.exp(-np.arange(200)/30)*rng.uniform(.2,1)*np.sin(2*np.pi*rng.uniform(1800,4200)*np.arange(200)/SR)
write('rain',loop(r+.35*dr,N))
# river
N=12*SR;v=fftfilt(noise(N+SR),200,2600);mod=.7+.3*fftfilt(noise(N+SR),.3,6);mod=(mod-mod.min())/(mod.max()-mod.min())*.6+.5;write('river',loop(v*mod,N))
# tractor engine
N=8*SR;tt=np.arange(N+SR)/SR;f0=42+2*np.sin(2*np.pi*.7*tt);ph=2*np.pi*np.cumsum(f0)/SR;e=sum(np.sin(h*ph)/h**.8 for h in range(1,9))*(.7+.3*np.sign(np.sin(ph*.5))*0+.3*np.sin(ph*2));e+=.25*lp(noise(N+SR),700);write('tractor',loop(e,N))
# animals: cluck, moo, baa
N=16*SR;a=np.zeros(N+SR)
def cluck():
    d=.09;tt=t(d);f=900+500*np.exp(-tt*30);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*30)+.4*np.sin(4*np.pi*np.cumsum(f)/SR)*np.exp(-tt*40)
def moo():
    d=1.3;tt=t(d);f=140-35*(tt/d)**2+4*np.sin(2*np.pi*5*tt);ph=2*np.pi*np.cumsum(f)/SR;s=sum(np.sin(h*ph)/h for h in range(1,9));return s*env(len(tt),.15,.4)
def baa():
    d=.9;tt=t(d);f=380+30*np.sin(2*np.pi*9*tt);ph=2*np.pi*np.cumsum(f)/SR;s=sum(np.sin(h*ph)/h**.7 for h in range(1,12))*(.6+.4*np.sin(2*np.pi*28*tt));return s*env(len(tt),.05,.3)
for p in (1.0,1.2,5.5,5.7,5.9,11.0,12.2): put(a,cluck()*.5,p)
put(a,moo()*.8,2.6);put(a,baa()*.6,8.4);put(a,moo()*.7,13.1);put(a,baa()*.5,14.3)
write('animals',loop(a+.004*noise(len(a)),N))
# crickets
N=10*SR;tt=np.arange(N+SR)/SR;c=np.zeros(N+SR)
for f0,ph0 in ((4300,0),(4700,.3),(5100,.7)):
    gate=(np.sin(2*np.pi*(2.1+ph0*.4)*tt+ph0)>.2)*(np.sin(2*np.pi*34*tt)>0)*1.0;c+=np.sin(2*np.pi*f0*tt)*gate*.5
write('crickets',loop(c+.01*noise(len(c)),N))
# music: soft pentatonic pad + arpeggio (C major pentatonic), seamless loop
N=36*SR;m=np.zeros(N+3*SR);pent=[261.63,293.66,329.63,392.0,440.0,523.25,587.33,659.25]
def note(f,d,v):
    tt=t(d);s=np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt)+.15*np.sin(6*np.pi*f*tt);return s*env(len(tt),.04,d*.7)*v
chords=[[130.81,196.0,261.63],[110.0,164.81,220.0],[87.31,130.81,174.61],[98.0,146.83,196.0]]
for bar in range(9):
    ch=chords[bar%4];st=bar*4.0
    for f in ch:put(m,note(f,4.6,.16),st)
    for k in range(8):put(m,note(pent[rng.integers(0,len(pent))]*(1 if k%2 else 2),1.2,.12*rng.uniform(.5,1)),st+k*.5)
# cheap reverb/delay
for dly,g in ((.29,.35),(.53,.25),(.81,.15)):
    i=int(dly*SR);m[i:]+=m[:-i]*g
write('music',loop(m,N,2*SR))
# ------------------------------------------------------------ logo & icons (drawn at 4x then downsampled)
def logo(size,rounded=True,bg=True):
    S=size*4;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
    if bg:
        for y in range(S):
            t_=min(1,y/(S*.62));c=(int(86+(255-86)*t_),int(177+(236-177)*t_),int(235+(180-235)*t_),255)
            d.line([(0,y),(S,y)],fill=c)
        d.ellipse([S*.58,S*.12,S*.86,S*.40],fill=(255,214,70,255))
        d.ellipse([S*.54,S*.08,S*.90,S*.44],outline=(255,230,130,120),width=int(S*.012))
        d.ellipse([-S*.3,S*.58,S*.9,S*1.5],fill=(76,160,72,255));d.ellipse([S*.25,S*.66,S*1.4,S*1.6],fill=(52,128,60,255))
        for i in range(-2,12):d.line([(i*S*.14,S),(S*.5+(i-5)*S*.02,S*.7)],fill=(44,112,54,255),width=int(S*.012))
    # wheat stalks
    def stalk(x0,h,lean,sc):
        pts=[(x0,S*.96)];
        for k in range(1,11):pts.append((x0+lean*k/10*S*.18,S*.96-h*k/10))
        d.line(pts,fill=(214,175,60,255),width=int(S*.022*sc))
        tx,ty=pts[-1]
        for k in range(8):
            yy=ty+k*S*.045*sc;off=S*.045*sc
            for sd in(-1,1):
                d.ellipse([tx+sd*off*.9-S*.026*sc,yy-S*.034*sc,tx+sd*off*.9+S*.026*sc,yy+S*.034*sc],fill=(245,200,70,255),outline=(190,140,30,255),width=int(S*.004))
        d.ellipse([tx-S*.026*sc,ty-S*.075*sc,tx+S*.026*sc,ty+S*.0*sc],fill=(250,214,90,255))
    stalk(S*.30,S*.50,-.5,1.0);stalk(S*.50,S*.62,0,1.18);stalk(S*.70,S*.50,.5,1.0)
    d.rounded_rectangle([S*.05,S*.08,S*.30,S*.2],radius=int(S*.03),fill=(20,40,28,215))
    return im.resize((size,size),Image.LANCZOS)
def mask_round(im,r):
    s=im.size[0];m=Image.new('L',(s*4,s*4),0);ImageDraw.Draw(m).rounded_rectangle([0,0,s*4-1,s*4-1],radius=int(r*s*4),fill=255);m=m.resize((s,s),Image.LANCZOS);o=Image.new('RGBA',(s,s),(0,0,0,0));o.paste(im,(0,0),m);return o
L=logo(1024)
# draw "3D" badge text with default font scaled
from PIL import ImageFont
def badge(im):
    s=im.size[0];d=ImageDraw.Draw(im)
    try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(s*.11))
    except Exception:f=ImageFont.load_default()
    d.text((s*.175,s*.14),'3D',font=f,fill=(255,224,102,255),anchor='mm');return im
L=badge(L);full=mask_round(L,.18)
full.resize((512,512),Image.LANCZOS).save(os.path.join(W,'ui','logo.png'),optimize=True)
full.save(os.path.join(R,'documentation','logo-1024.png'),optimize=True) if os.path.isdir(os.path.join(R,'documentation')) else None
sizes={'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192};fg={'mdpi':108,'hdpi':162,'xhdpi':216,'xxhdpi':324,'xxxhdpi':432}
for dn,px in sizes.items():
    d=os.path.join(AND,'mipmap-'+dn);os.makedirs(d,exist_ok=True);mask_round(L.resize((px,px),Image.LANCZOS),.2).save(os.path.join(d,'ic_launcher.png'),optimize=True)
    # adaptive foreground: art scaled into the 66% safe zone of the 108dp canvas, transparent surround
    f=fg[dn];art=logo(1024,bg=False).resize((int(f*.62),int(f*.62)),Image.LANCZOS);c=Image.new('RGBA',(f,f),(0,0,0,0));c.paste(art,((f-art.size[0])//2,(f-art.size[1])//2),art);c.save(os.path.join(d,'ic_launcher_foreground.png'),optimize=True)
print('assets generated')
