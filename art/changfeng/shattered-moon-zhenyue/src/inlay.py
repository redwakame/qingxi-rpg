"""Enamel/metal index maps for the sword. Coordinates in model space, +Y up.
Run python inlay.py. No image library, lighting, or visual reference assets.
"""
import numpy as np
from math import *
from pathlib import Path
from random import Random
folder=Path(__file__).resolve().parent
# Pixel centres, including both edges of every filigree stroke.
def start(w,h,x0,y0,extent):
 global raw,X,Y,scale,left,bottom
 raw=np.zeros((h,w),np.uint8);scale=w/extent;left=x0;bottom=y0
 X=x0+(np.arange(w)+.5)/scale;Y=y0+(np.arange(h)+.5)/scale
def finish(name):
 print(name,raw.shape,np.bincount(raw.ravel()))
 raw.tofile(folder/name)
def bounds(x,y,u,v,pad):
 i=max(0,floor((min(x,u)-pad-left)*scale));j=max(0,floor((min(y,v)-pad-bottom)*scale))
 k=ceil((max(x,u)+pad-left)*scale);l=ceil((max(y,v)+pad-bottom)*scale)
 if k<=i or l<=j:return None
 return X[None,i:k],Y[j:l,None],raw[j:l,i:k]
def dot(c,x,y,r):
 b=bounds(x,y,x,y,r)
 if b:
  U,V,A=b;A[(U-x)**2+(V-y)**2<=r*r]=c
def line(c,w,P,end=None):
 n=len(P)-1
 for i,((x,y),(u,v)) in enumerate(zip(P,P[1:])):
  r=.5*(w if end is None else w+(end-w)*(i+.5)/n)
  b=bounds(x,y,u,v,r)
  if not b:continue
  U,V,A=b;a=u-x;d=v-y
  t=np.clip(((U-x)*a+(V-y)*d)/(a*a+d*d+1e-30),0.,1.)
  A[(U-x-a*t)**2+(V-y-d*t)**2<=r*r]=c
def poly(c,P):
 # Horizontal parity scan conversion, preserving exact material indices.
 cuts={}
 for (x,y),(u,v) in zip(P,P[1:]+P[:1]):
  if v==y:continue
  lo=max(0,ceil((min(y,v)-bottom)*scale-.5))
  hi=min(len(Y),ceil((max(y,v)-bottom)*scale-.5))
  for j in range(lo,hi):
   h=x+(u-x)*(Y[j]-y)/(v-y)
   cuts.setdefault(j,[]).append(max(0,ceil((h-left)*scale-.5)))
 for j,ix in cuts.items():
  ix.sort()
  for a,b in zip(ix[::2],ix[1::2]):raw[j,a:b]=c
def bez(*xy):
 P=[xy[:2]]
 for i in range(2,len(xy),6):
  x,y=P[-1];a,b,u,v,h,k=xy[i:i+6]
  n=max(8,min(100,ceil((hypot(x-a,y-b)+hypot(a-u,b-v)+hypot(h-u,k-v))*scale/7)))
  for m in range(1,n+1):
   t=m/n;s=1-t
   P.append((x*s**3+3*a*s*s*t+3*u*s*t*t+h*t**3,y*s**3+3*b*s*s*t+3*v*s*t*t+k*t**3))
 return P
def pen(c,w,end,*xy):line(c,w,bez(*xy),end)
def arc(x,y,r,a=0,b=360,h=None):
 if h is None:h=r
 n=max(12,ceil(abs(b-a)/3))
 return [(x+r*cos(radians(a+(b-a)*i/n)),y+h*sin(radians(a+(b-a)*i/n))) for i in range(n+1)]
def ring(c,w,x,y,r,a=0,b=360,h=None,end=None):line(c,w,arc(x,y,r,a,b,h),end)
def jewel(x,y,r,c=5):
 dot(6,x,y,r*1.28);dot(c,x,y,r)
def star(x,y,r,material=7):
 # Four elongated curved rays.
 p=[]
 for i in range(4):
  for j in range(16):
   a=(i+j/16)*pi/2
   p.append((x+.72*r*cos(a)**3,y+r*sin(a)**3))
 poly(material,p);dot(material,x,y,.125*r)
def moon(x,y,r,dx,dy):
 # Intersection of two equal-radius circles, no punched-out background.
 xx=X[None,:]-x; yy=Y[:,None]-y
 d=np.hypot(xx,yy)/r;e=np.hypot(xx/r-dx,yy/r-dy)
 on=(d<=1)&(e>=1)
 raw[on]=4
 raw[on&((e<1.060)|(d>.952))]=3
 raw[on&(d>.965)]=5
 raw[on&(e<1.023)]=4
# Auspicious cloud: layered scallops, coiled centre, long trailing tails.
def cloud(x,y,s,mirror=1,weight=1,col=5):
 def path(*p):return [(x+a*s*mirror,y+b*s) for a,b in bez(*p)]
 def f(c,w,q,*p):line(c,w*s*weight,path(*p),q*s*weight)
 bank=path(-2.72,-.16,-1.47,-.10,-1.18,-.30,-1.09,.05,-1.03,.24,-.83,.28,-.68,.20,-.57,.70,.03,.81,.30,.45,.42,.30,.36,.10,.34,.06,.63,.35,1,.19,1,-.02,1,-.30,.58,-.26,.30,-.26,-.11,-.29,-.11,-.60,-.74,-.58)
 poly(1,bank);line(col,.084*s*weight,bank,.014*s*weight)
 f(col,.084,.025,.30,.45,.05,.73,-.50,.37,-.28,.07,-.15,-.12,.21,.04,.08,.23,.01,.32,-.13,.24,-.08,.16)
 f(3,.048,.014,-.60,.12,-.54,-.14,-.31,-.25,.02,-.18)
 f(col,.065,.009,-.52,-.27,-1.12,-.48,-1.75,-.24,-2.28,-.42)
 f(col,.055,.010,.5,-.03,1.19,-.03,1.33,-.11,2.02,.10)
 f(6,.055,.014,.38,-.39,.94,-.42,1.15,-.22,1.48,-.28)
def mountain(c,outline,P,amp,seed):
 rnd=Random(seed)
 def rag(A,B,amp):
  x,y=A;u,v=B
  if hypot(x-u,y-v)<.019:return [A]
  p=((u+x)/2,(v+y)/2+rnd.uniform(-amp,amp))
  return rag(A,p,amp*.59)+rag(p,B,amp*.59)
 R=[]
 for a,b in zip(P,P[1:]):R+=rag(a,b,amp)
 R+=[P[-1]]
 poly(c,R+[(R[-1][0],-.45),(R[0][0],-.45)])
 line(outline,.006,R)
 return R
def disk():
 start(1024,1024,-1,-1,2)
 # Outer clasp. A single fine inside lip interrupted by pearl studs.
 ring(6,.012,0,0,.918)
 ring(5,.0055,0,0,.901)
 for a in range(0,360,45):
  ring(6,.005,0,0,.884,a+4,a+41)
  jewel(.884*cos(radians(a)),.884*sin(radians(a)),.009)
 # Moon and pole star.
 moon(-.085,.376,.346,.35,.277)
 ring(6,.005,-.085,.376,.371,132,285,end=.0018)
 ring(5,.0035,-.085,.376,.383,175,257,end=.0018)
 star(.209,.465,.134)
 ring(3,.003,.209,.465,.049,18,69)
 ring(3,.003,.209,.465,.049,201,251)
 for x,y,r in [(-.145,.794,.006),(.11,.673,.005),(.32,.59,.008),(.385,.625,.004),(-.041,.53,.005),(-.52,.42,.006),(.42,.386,.004),(-.579,.586,.008)]:
  dot(3,x,y,r)
 cloud(-.572,.313,.162,1, .75)
 cloud(.57,.223,.186,-1,.71)
 cloud(.386,.685,.075,-1,.95,6)
 pen(3,.004,.001,-.41,.156,-.17,.16,-.095,.115,.137,.147)
 # Distant foothills, closer peaks and deep forested headlands.
 mountain(2,3,[(-1,-.205),(-.52,-.02),(-.35,-.083),(-.176,.005),(-.108,-.047),(.013,.067),(.082,.021),(.158,.094),(.305,-.011),(.392,.041),(.55,-.044),(.865,.032),(1,-.06)],.016,118)
 mountain(1,5,[(-.98,.088),(-.751,.127),(-.608,.037),(-.491,.172),(-.412,.032),(-.353,.061),(-.268,-.089),(-.199,-.078),(-.064,-.159),(.153,-.086),(.267,.043),(.345,-.024),(.426,.128),(.493,.056),(.628,.1),(.809,-.079),(.955,.009)],.014,119)
 for p in [[(-.496,.155),(-.507,.018),(-.53,.037),(-.604,-.123),(-.544,-.066),(-.549,-.106),(-.458,.02)],[(-.358,.04),(-.398,-.04),(-.415,-.134),(-.351,-.058)],[(.268,.032),(.215,-.086),(.25,-.06),(.242,-.105),(.281,-.028)],[(.431,.111),(.451,-.029),(.49,-.001),(.56,-.096),(.49,.043)]]:
  poly(2,p);line(3,.004,p[:3],.002)
 mountain(0,6,[(-1,-.052),(-.821,.024),(-.684,-.072),(-.64,-.031),(-.487,-.162),(-.386,-.104),(-.311,-.162),(-.183,-.186),(-.080,-.229),(.22,-.161),(.29,-.175),(.513,-.026),(.599,-.045),(.746,.109),(.804,.02),(.97,.164)],.012,5)
 # Water, distant islets and mirrored crescent.
 poly(1,[(-1,-.201),(-.2,-.192),(.15,-.172),(1,-.148),(1,-1),(-1,-1)])
 for c,p in [(0,[(-.95,.038),(-.72,-.09),(-.64,-.063),(-.401,-.21),(-.144,-.285),(-.35,-.274),(-.484,-.312),(-.9,-.342)]),(0,[(1,.068),(.715,-.008),(.60,-.096),(.32,-.166),(.163,-.224),(.35,-.228),(.52,-.259),(.78,-.266),(.95,-.247)])]:
  poly(c,p);line(5,.008,p,.003)
 rnd=Random(144)
 for i in range(31):
  y=-.215-i*.0205
  for j in range(6):
   x=rnd.uniform(-.825,.806);w=rnd.uniform(.028,.178)
   if x<-.23 and y>-.36 or x>.21 and y>-.30:continue
   pen(rnd.choice([0,2,2,2,3,6]),rnd.uniform(.003,.011),.001,x,y,x+w*.4,y+.008,x+w*.6,y-.008,x+w,y)
 for i in range(19):
  y=-.19-.026*i
  x=-.034+sin(i*2.43)*.041-.006*i
  w=rnd.uniform(.045,.172)*(1-.024*i)
  p=bez(x-w,y,x-.03,y+.006,x+.04,y-.012,x+w,y+.004)
  line([4,3,5,3][i%4],.011 if i<11 else .006,p,.002)
  dot(4,x+w+.021,y,.005)
 # Long gold tides, with interior enamel striations.
 for i in range(4):
  j=i*.03
  pen(5 if i==0 else 2,.012-i*.001,.002,-.926,-.365-j,-.613,-.281-j,-.601,-.638-j,-.218,-.506-j,.029,-.437-j,.036,-.384-j,.235,-.426-j)
 for i in range(4):
  j=i*.031
  pen(5 if i==0 else 0,.012-i*.001,.003,.86,-.315-j,.439,-.304-j,.356,-.717-j,-.113,-.697-j,-.278,-.693-j,-.406,-.597-j,-.69,-.74-j)
 for i in range(3):pen(3 if i==0 else 6,.006,.002,.775,-.455-i*.032,.509,-.515-i*.032,.380,-.808-i*.032,.064,-.79-i*.032)
 # Distinct bezel beyond the scene.
 ring(6,.012,0,0,.918);ring(5,.005,0,0,.903)
 raw[Y[:,None]**2+X[None,:]**2>.93**2]=0
 finish('disk.bin')
def root():
 start(3072,768,0,-.45,3.6)
 # Fine wire edging, gold pins, interlocking scrolls under the guard.
 for j,c in enumerate([5,6]):
  pen(c,.007-.002*j,.001,0,.329-j*.015,.76,.323-j*.014,1.71,.368-j*.006,2.058,.276-j*.008)
  pen(c,.006-.002*j,.001,0,-.242+j*.014,.75,-.237+j*.011,1.61,-.256+j*.007,2.03,-.209+j*.007)
 for y in [.263,-.192]:
  q=1 if y>0 else -1
  for k in range(3):
   t=y-q*k*.011
   pen([6,5,6][k],.008,.002,0,t,.165,t,.223,.123*q,.355,.105*q)
 for x in [.048,.07,.103]:
  pen(6 if x!=.07 else 5,.007,.003,x,-.211,x+.082,-.092,x+.083,.138,x,.293)
 # Guard-side symmetrical hollow tendrils.
 for q in [-1,1]:
  pen(5,.007,.001,.018,.118*q,.157,.134*q,.235,.128*q,.31,.033*q,.36,-.022*q,.386,-.004*q,.407,.003*q)
  pen(6,.005,.001,.084,.097*q,.223,.105*q,.22,.072*q,.298,.018*q)
  pen(5,.007,.002,.358,.093*q,.314,.148*q,.214,.126*q,.228,.064*q,.24,.002*q,.313,.044*q,.27,.066*q)
  jewel(.256,.066*q,.006)
 jewel(.181,0,.011)
 # Moon cartouche. A bare surround provides isolation for selective glow.
 dot(1,.53,0,.167)
 dot(0,.53,0,.145)
 ring(6,.007,.53,0,.149)
 ring(5,.004,.53,0,.168)
 for a,b in [(36,163),(201,330)]:
  ring(5,.007,.53,0,.185,a,b,end=.002)
  for j in [a+5,a+10,a+15]:
   dot(6,.53+.198*cos(radians(j)),.198*sin(radians(j)),.0026)
 moon(.516,.001,.118,.37,.278)
 star(.596,.041,.027)
 for a in [0,90,180,270]:
  rad=radians(a);xx=.53+.168*cos(rad);yy=.168*sin(rad)
  jewel(xx,yy,.008)
  star(xx,yy,.016,5)
 # A sliver of night-water enamel, with long filaments feeding the large seal.
 blade=bez(.677,-.063,.977,-.307,1.157,.147,1.568,.006,1.810,-.08,1.904,-.16,2.145,-.132)
 edge=bez(2.145,-.132,1.872,-.389,1.658,.153,1.276,-.087,1.032,-.239,.878,-.245,.677,-.063)
 poly(1,blade+edge)
 line(5,.009,blade,.002);line(6,.007,edge,.002)
 for k in range(4):
  h=k*.014
  pen([3,2,5,0][k],.005,.001,.718,-.1-h,.988,-.326-h,1.22,.166-h,1.641,-.035-h,1.851,-.139-h,1.88,-.166-h,2.076,-.156-h)
 # Intersecting tide lines and wavelets with an upturned spiral.
 pen(5,.008,.002,.525,-.222,.928,-.264,1.178,.11,1.482,.104,1.7,.103,1.826,-.137,1.928,-.116)
 pen(6,.005,.001,.716,-.206,.978,-.165,1.177,.069,1.334,.065)
 pen(5,.006,.001,1.104,-.191,1.328,-.212,1.332,-.017,1.525,-.018,1.652,-.015,1.745,-.108,1.895,-.13)
 pen(3,.004,.001,1.223,-.185,1.417,-.143,1.423,-.038,1.592,-.065)
 pen(5,.006,.001,1.337,-.196,1.552,-.194,1.515,-.079,1.583,-.093,1.648,-.105,1.602,-.184,1.578,-.137)
 pen(6,.004,.001,1.49,-.196,1.633,-.221,1.688,-.118,1.768,-.164,1.825,-.197,1.856,-.206,1.934,-.199)
 jewel(1.793,-.193,.005)
 jewel(1.815,-.204,.003)
 # Wind, cloud head and river mist. Long upper bow from the crescent
 # grazes the seal at a tangent.
 pen(5,.008,.001,.306,.184,.503,.305,.605,.305,.787,.256,1.054,.179,1.137,.319,1.468,.301,1.788,.284,1.883,.114,2.08,.133)
 pen(6,.005,.001,.367,.177,.529,.266,.651,.286,.826,.233,.976,.188,1.061,.263,1.223,.254)
 pen(5,.006,.001,.68,-.019,.959,.015,1.003,.197,1.318,.186,1.492,.18,1.596,.13,1.69,.082)
 pen(6,.004,.001,.726,-.035,.993,.015,1.067,.179,1.283,.167)
 cloud(.406,.222,.070,1,.94)
 cloud(.927,.112,.133,-1,.85)
 cloud(1.432,.201,.092,1,.83)
 cloud(1.864,.096,.118,-1,.84)
 cloud(.829,-.056,.069,1,1.0,6)
 for x,y,r in [(1.08,.255,.007),(1.134,.242,.004),(1.169,.27,.004),(1.748,.249,.006),(1.80,.224,.004),(1.146,-.123,.007),(1.176,-.106,.004),(1.253,-.12,.003),(.209,.209,.005),(.627,.19,.004)]:jewel(x,y,r)
 # Great seal, paired horns and a procession of fine little pearl studs.
 x,y=2.32,.04
 for a,b in [(14,73),(107,165),(186,232),(308,355)]:
  ring(5,.008,x,y,.298,a,b,end=.002)
  ring(6,.004,x,y,.311,a+6,b,end=.001)
  for t in [a+1,a+6,a+11]:
   jewel(x+.32*cos(radians(t)),y+.32*sin(radians(t)),.004)
 ring(6,.005,x,y,.282)
 for sign in [1,-1]:
  for i in range(3):
   h=i*.014
   if sign>0:
    pen([5,6,5][i],.006,.001,1.663,.311-h,1.963,.251-h,1.921,.357-h,2.207,.318-h)
   else:
    pen([6,5,6][i],.006,.001,1.777,-.21+h,1.926,-.24+h,1.977,-.147+h,2.163,-.2+h)
  for t in [0,1]:
   q=1 if not t else -1
   pen(5,.006,.001,x+sign*.289,y+q*.077,x+sign*.334,y+q*.018,x+sign*.352,y+q*.012,x+sign*.458,y)
  jewel(x+sign*.365,y,.008)
 # Long tapering brushwork toward the blade. Leave the far end bare.
 tail=bez(2.503,.284,2.702,.162,2.772,.059,2.948,.149,3.081,.217,3.176,.195,3.263,.146)
 lower=bez(3.263,.146,3.026,.231,2.96,.037,2.781,.107,2.664,.147,2.57,.145,2.503,.284)
 poly(1,tail+lower);line(5,.007,tail,.001);line(6,.004,lower,.001)
 pen(5,.006,.001,2.45,.322,2.637,.27,2.76,.182,2.947,.24,3.214,.323,3.228,.135,3.474,.137)
 pen(6,.004,.001,2.733,.253,2.985,.207,3.121,.344,3.308,.172)
 pen(5,.006,.001,2.537,-.171,2.72,-.087,2.809,.136,3.03,.07,3.179,.026,3.202,.056,3.411,.074)
 pen(5,.008,.001,2.403,-.249,2.657,-.218,2.755,-.002,2.956,-.018,3.132,-.033,3.234,-.122,3.448,-.037)
 pen(6,.006,.001,2.577,-.18,2.781,-.112,2.785,-.008,2.997,-.053,3.139,-.089,3.212,-.097,3.295,-.089)
 pen(3,.004,.001,2.714,-.129,2.95,.029,3.041,-.12,3.163,-.104)
 pen(5,.004,.001,2.654,-.18,2.834,-.085,2.89,-.097,3.015,-.138,3.086,-.166,3.139,-.17,3.187,-.164)
 cloud(2.844,.162,.084,1,.95)
 cloud(2.888,-.084,.075,-1,.96)
 cloud(3.096,.036,.061,1,1.0,6)
 for x,y,s in [(3.31,.121,.005),(3.349,.116,.003),(3.217,-.019,.004),(3.246,-.011,.003),(3.345,-.045,.003),(2.89,.256,.004),(2.667,-.209,.004)]:jewel(x,y,s)
 dot(0,2.32,.04,.274)
 finish('root.bin')
if __name__=='__main__':
 disk();root()
