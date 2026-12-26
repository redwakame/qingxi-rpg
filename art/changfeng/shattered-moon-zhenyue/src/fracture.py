"""Blade rest space. Plane subdivisions are convex and conserve area at both levels."""
import numpy as np, math, random, struct
random.seed(917)
def clip(P,a,b,c):
    Q=[]
    for p,q in zip(P,P[1:]+P[:1]):
        u,v=a*p[0]+b*p[1]+c,a*q[0]+b*q[1]+c
        if u>=-1.e-10: Q.append(p)
        if u*v<0 and abs(u)>1.e-10 and abs(v)>1.e-10:Q.append(tuple(p[i]+(q[i]-p[i])*u/(u-v) for i in range(2)))
    return Q
def area(poly):
    return abs(sum(p[0]*q[1]-p[1]*q[0] for p,q in zip(poly,poly[1:]+poly[:1]))*.5)
def center(P):return [sum(p[k] for p in P)/len(P) for k in range(2)]
def split(P):
    l=random.uniform(1.1,2.6)
    (d,x,y)=max((((q[0]-p[0])/l)**2+(q[1]-p[1])**2,(q[0]-p[0])/l,q[1]-p[1]) for p in P for q in P)
    a=math.atan2(y,x)+random.uniform(-.75,.75)
    x,y=math.cos(a)/l,math.sin(a)
    offset=-sum((x*p[0]+y*p[1]) for p in P)/len(P)+random.uniform(-.105,.105)*math.sqrt(d)
    return [clip(P,x,y,offset),clip(P,-x,-y,-offset)]
def cut(P,gem):
    A=[]
    for p,q in zip(gem,gem[1:]+gem[:1]):
        a,b=p[1]-q[1],q[0]-p[0]
        c=-a*p[0]-b*p[1]
        R=clip(P,-a,-b,-c)
        if area(R)>1.e-9:A.append(R)
        P=clip(P,a,b,c)
    assert abs(area(P)-area(gem))<1e-7
    return A
# The root stays on the hilt. Counterclockwise master boundaries in local blade space.
y=.39
root=[(0,-y),(.83,-y),(1.44,-.11),(1.01,.118),(.91,y),(0,y)]
# Two convex sections share a notch at P, surrounded by remaining steel.
p=(1.44,-.11)
# Replace the nonconvex residual with a fan of triangles.
pre=[[(.83,-y),(1.58,-y),p],[p,(1.58,-y),(1.52,y)],[p,(1.52,y),(1.01,.118)],[(1.01,.118),(1.52,y),(.91,y)]]
med=[(1.71,-.074),(2.29,-.329),(2.91,-.216),(2.75,.269),(2.42,.385),(2.135,.34)]
f1=[(3.5,-.172),(4.32,-.255),(5.48,.06),(4.53,.23)]
f2=[(5.94,.11),(6.57,-.183),(7.86,-.082),(6.85,.259)]
bands=[(1.58,1.52),(3.14,3.32),(5.76,5.56),(8.12,8.29)]
# Final three pairs of interleaved blocks plus the solid point.
ed=[((8.12,-y),(8.205,0),(8.29,y)),((8.86,-y),(8.68,-.12),(8.98,y)),((9.29,-y),(9.48,.11),(9.51,y)),((9.99,-y),(10.07,.045),(9.95,y))]
# Use tip-plane y taper in the renderer.
tip=[ed[-1][0],(10.45,-y),(10.45,y),ed[-1][2],ed[-1][1]]
singles=[(1,med),(2,f1),(3,f2),(4,tip)]
P=[(0,p) for p in pre]
for (a,b),(c,d),g in zip(bands,bands[1:],[med,f1,f2]):
    P.extend((0,p) for p in cut([(a,-y),(c,-y),(d,y),(b,y)],g))
for k in range(3):
 for row in range(2):
    t=5+2*k+row;P.append((t,[ed[k][row],ed[k+1][row],ed[k+1][row+1],ed[k][row+1]]))
def subdiv(cells,n):
 while len(cells)<n:
    k=max(range(len(cells)),key=lambda i:area(cells[i][1])*random.uniform(.38,1.35))
    kind,p=cells[k];a,b=split(p)
    if min(area(a),area(b))<.1*area(p):continue
    cells[k]=(kind,a);cells.append((kind,b))
subdiv(P,349)
prim=P+singles
assert len(prim)==353 and abs(area(root)+sum(area(p) for _,p in prim)-10.45*.78)<1.e-6
sec=[(i,p) for i,(_,p) in enumerate(P)];subdiv(sec,996)
sec.extend((i,prim[i][1]) for i in range(349,353))
assert len(sec)==1000 and abs(sum(area(p) for _,p in sec)-sum(area(p) for _,p in prim))<1.e-7
# Additional collinear vertices sample spine curvature and the sharpened sweep of the point.
def outline(p):
 L=[]
 for a,b in zip(p,p[1:]+p[:1]):
    n=math.ceil(abs(b[0]-a[0])*(11 if max(b[0],a[0])>8 else 4.0)+1e-5)
    for j in range(n):L.append(tuple(a[k]+(b[k]-a[k])*j/n for k in (0,1)))
 return L
with open('blade.bin','wb') as file:
 for j,p in [(-1,root)]+sec:
    tag,pp=(-1,root) if j<0 else prim[j]
    out=outline(p)
    file.write(struct.pack('<iii5f',tag,j,len(out),*center(pp),*center(p),area(p)))
    file.write(np.asarray(out,dtype='<f4').tobytes())
 # Edge lighting paths. Only pre-existing seams participate.
 for tag,poly in prim:
    file.write(struct.pack('<i',len(poly)));file.write(np.asarray(poly,dtype='<f4').tobytes())
print('353 -> 1000, area conserved. Secondary range',min(area(p) for _,p in sec),max(area(p) for _,p in sec))
