"""Procedural guard, silk-wrapped grip and moon pommel for 碎月归潮.
Run with Python and NumPy. Distances are in blade coordinates, not pixels.
"""
from pathlib import Path
import numpy as np

GOLD, LIGHT, SILK, BLUE, STEEL, JADE, PATINA = range(1, 8)
out = []
pi = np.pi


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def tangent(p, axis, closed):
    f = unit(np.roll(p, -1, axis) - p)
    b = np.roll(f, 1, axis)
    if not closed:
        head = (slice(None),) * axis + (0,)
        tail = (slice(None),) * axis + (-1,)
        b[head] = f[head]
        f[tail] = b[tail]
    return f + b


def mesh(p, mat, wrap=(False, True), reverse=False, ref=None):
    """Connect rows into quads and split them on a consistent diagonal."""
    u, v = p.shape[:2]
    du = tangent(p, 0, wrap[0])
    dv = tangent(p, 1, wrap[1])
    n = unit(np.cross(du, dv))
    if reverse:
        n *= -1
    if ref is not None:
        n = np.where((n * ref).sum(-1, keepdims=True) < 0, -n, n)
    h, w = u - (not wrap[0]), v - (not wrap[1])
    ids = np.arange(u * v).reshape(u, v)
    a = ids[:h, :w]
    b = np.roll(ids, -1, 0)[:h, :w]
    c = np.roll(ids, (-1,-1), (0,1))[:h, :w]
    d = np.roll(ids, -1, 1)[:h, :w]
    faces = np.stack((a,b,c,a,c,d), -1).reshape(-1,3)
    vertices = np.concatenate((p,n), -1).reshape(-1,6)[faces]
    mats = np.repeat(np.broadcast_to(mat,(h,w)).ravel(),2)
    layer = np.empty((len(faces),3,7),dtype='<f4')
    layer[:,:,:6] = vertices
    layer[:,:,6] = mats[:,None]
    out.append(layer)


def revolve(profile, count=32, flute=0):
    """Elliptical turning around the tang. Material belongs to the next span."""
    x, r, s, m = np.array(profile,dtype=float).T[:,:,None]
    t = np.arange(count)*2*pi/count
    fac = 1 + flute*np.cos(8*t)
    p = np.stack(np.broadcast_arrays(x, r*np.cos(t)*fac, s*np.sin(t)*fac), -1)
    mesh(p,m[:-1],reverse=True)


def bezel(x,y,profile,count=32):
    """Closed annular turning in the blade plane; profiles run inside to outside."""
    a,b,z,m = np.array(profile,dtype=float).T[:,:,None]
    angle = np.arange(count)*2*pi/count
    p = np.stack(np.broadcast_arrays(x+a*np.cos(angle),y+b*np.sin(angle),z),-1)
    mesh(p,m,wrap=(True,True))


def bead(center, radii, material, slices=12, rows=7):
    a = np.linspace(-pi/2+.001,pi/2-.001,rows)[:,None]
    b = 2*pi*np.arange(slices)/slices
    p = np.stack(np.broadcast_arrays(np.cos(a)*np.cos(b), np.cos(a)*np.sin(b), np.sin(a)),-1)
    mesh(np.asarray(center)+p*np.asarray(radii),material,reverse=True)


def grip():
    # An oval tang and subtly waisted wood core wrapped with dark foundation silk.
    def section(x):
        return .161 + .012*((x+1.80)/1.28)**2
    x = np.linspace(-3.095,-.496,15)
    revolve([(a,section(a),section(a)*.88,SILK) for a in x],32)

    # Two interleaved courses of woven silk. A quarter-turn exchanges which
    # ribbon is on top. Gold thread runs just inside one selvedge.
    count=12
    pitch=2.54/count
    t = np.arange(32)[:,None]*pi/16
    for i in range(count):
        xc = -3.07+(i+.5)*pitch
        for side in (1,-1):
            cross = np.array([-.047,-.043,-.037,-.031,-.019,.006,.030,.041,.047])
            roll = np.array([-.017,-.004,.001,.0025,.004,.006,.003,-.003,-.017])
            xx = xc + side*(.108*np.sin(t)+cross)
            r = section(xx)+.015 + side*.0074*np.cos(2*t) + roll
            p = np.stack((xx,r*np.sin(t),r*.88*np.cos(t)), -1)
            normal = p.copy()
            normal[:,:,0] = 0
            colors = [SILK,SILK,GOLD,BLUE,SILK,SILK,BLUE,SILK] if side<0 else [SILK,SILK,BLUE,SILK,SILK,BLUE,SILK,SILK]
            mesh(p, colors, wrap=(True,False),ref=normal)

    # Gilt pins sit in the recesses between the laces, not on the ribbon.
    for i in range(1,count):
        x=-3.07+i*pitch
        for s in (-1,1):
            bead((x,0,s*section(x)*.88),(.017,.026,.009),GOLD,8,4)


def collar():
    # The back ferrule and the guard-side ferrule share a repeated turned moulding.
    for origin,sign in ((-3.00,-1),(-.600,1)):
        profile=[
            (0,.158,SILK),(.003,.196,PATINA),(.012,.205,GOLD),
            (.022,.212,LIGHT),(.034,.212,GOLD),(.041,.205,PATINA),
            (.049,.202,GOLD),(.059,.211,GOLD),(.068,.212,STEEL),
            (.077,.207,STEEL),(.151,.207,STEEL),(.159,.213,GOLD),
            (.169,.219,LIGHT),(.182,.219,GOLD),(.191,.211,PATINA),
            (.200,.209,GOLD),(.219,.223,GOLD),(.233,.222,PATINA),(.240,.195,PATINA)]
        prof=[(origin+sign*a,r,.90*r,m) for a,r,m in profile]
        if sign<0:
            prof=[(*prof[j][:3],prof[j-1][3]) for j in range(len(prof)-1,-1,-1)]
        revolve(prof,32)

        # Chased zig-zag and droplet inlays on the midnight-blue ferrules.
        t=np.arange(96)[:,None]*2*pi/96
        for phase in (1,-1):
            xx=origin+sign*(.114+phase*.026*np.cos(8*t)+np.array([-.006,0,.006]))
            r=np.array([.207,.213,.207])
            p=np.stack((xx,r*np.cos(t),.9*r*np.sin(t)),axis=-1)
            mesh(p,[GOLD,LIGHT],wrap=(True,False),reverse=sign<0)
        for i in range(8):
            a=i*pi/4
            bead((origin+sign*.114,.207*np.cos(a),.187*np.sin(a)),(.011,.014,.014),JADE,8,4)

    # Eight lobes of the gilded ferrule open towards the guard.
    revolve([
        (-.397,.196,.172,PATINA),(-.365,.219,.198,GOLD),
        (-.348,.235,.207,LIGHT),(-.338,.237,.209,GOLD),
        (-.311,.224,.205,PATINA),(-.283,.246,.223,GOLD),
        (-.258,.267,.233,GOLD),(-.217,.234,.207,PATINA)
    ],40,.026)


def pommel():
    # Pierced moon loop, with concentric polished arrises on the two broad faces.
    # The offset throat merges into the grip socket but leaves the eye fully open.
    sec=[
        (.119,.154,-.047,PATINA),(.119,.154,.047,GOLD),
        (.123,.158,.069,LIGHT),(.133,.168,.079,GOLD),(.144,.181,.085,PATINA),
        (.150,.187,.082,STEEL),(.157,.196,.088,STEEL),(.174,.218,.093,JADE),
        (.181,.226,.091,PATINA),(.186,.232,.087,LIGHT),
        (.196,.243,.091,GOLD),(.212,.259,.081,GOLD),(.223,.270,.058,PATINA),
        (.229,.276,.023,GOLD),(.230,.277,.010,LIGHT),(.230,.277,-.010,GOLD),
        (.229,.276,-.023,PATINA),(.223,.270,-.058,GOLD),(.212,.259,-.081,GOLD),
        (.196,.243,-.091,LIGHT),(.186,.232,-.087,PATINA),(.181,.226,-.091,JADE),
        (.174,.218,-.093,STEEL),(.157,.196,-.088,STEEL),(.150,.187,-.082,PATINA),
        (.144,.181,-.085,GOLD),(.133,.168,-.079,LIGHT),(.123,.158,-.069,GOLD)]
    bezel(-3.420,0,sec,48)
    revolve([
        (-3.292,.003,.005,GOLD),(-3.286,.093,.082,GOLD),(-3.265,.142,.135,GOLD),
        (-3.251,.174,.159,LIGHT),(-3.238,.196,.171,GOLD),
        (-3.218,.204,.180,PATINA),(-3.208,.193,.175,GOLD),
        (-3.190,.182,.170,PATINA)],32,.020)
    for s in (-1,1):
        for j in range(2,11):
            a=j*pi/6
            bead((-3.420+.165*np.cos(a),.205*np.sin(a),s*.091),(.010,.010,.005),LIGHT,8,4)


def bezier(controls,n):
    """Joined cubic curves with continuous width and metal depth."""
    a=np.array(controls,dtype=float)
    t=np.linspace(0,1,n+1)[:,None]
    basis=np.concatenate(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3),axis=1)
    chunks=[basis@a[i:i+4] for i in range(0,len(a)-1,3)]
    return np.concatenate([q[:-1] for q in chunks[:-1]]+[chunks[-1]])


def scroll(controls,side,steps=8,rim=False):
    line=bezier(controls,steps)
    line[:,1]*=side
    normal=unit(np.gradient(line[:,:2],axis=0))[:,::-1].copy()
    normal[:,0]*=-1
    if rim:
        # Cross section cut with two champagne ridges and recessed engraving.
        face=[(-1,0,PATINA),(-.95,.63,GOLD),(-.80,.89,LIGHT),(-.61,.96,GOLD),
              (-.38,.88,PATINA),(-.24,.94,GOLD),(0,1,GOLD),(.24,.94,PATINA),
              (.38,.88,GOLD),(.61,.96,LIGHT),(.80,.89,GOLD),(.95,.63,PATINA),(1,0,0)]
    else:
        face=[(-1,0,PATINA),(-.87,.70,GOLD),(-.53,.91,LIGHT),(-.27,.97,GOLD),
              (.18,1,GOLD),(.73,.87,PATINA),(1,0,0)]
    profile=face[:-1]+[(face[j][0],-face[j][1],face[j-1][2]) for j in range(len(face)-1,0,-1)]
    u,v,m=np.array(profile).T
    xy=line[:,None,:2]+normal[:,None,:]*line[:,None,2:3]*u[None,:,None]
    z=line[:,3:4]*v
    p=np.concatenate((xy,z[:,:,None]),axis=-1)
    mesh(p,m,ref=p-np.column_stack((line[:,:2],np.zeros(len(line))))[:,None,:])


def guard():
    # The heavy central bridge receives the blade. The last steel throat
    # projects only 0.16 along the blade, leaving the spine and edge exposed.
    revolve([
        (-.288,.177,.158,GOLD),(-.251,.248,.211,GOLD),
        (-.198,.280,.227,PATINA),(-.089,.287,.230,GOLD),
        (.017,.269,.222,GOLD),(.053,.257,.197,PATINA),
        (.070,.279,.168,GOLD),(.086,.301,.153,LIGHT),
        (.098,.301,.149,GOLD),(.111,.297,.137,STEEL),
        (.148,.313,.114,GOLD),(.162,.312,.108,GOLD),
        (.169,.298,.093,PATINA),(.169,.002,.002,STEEL)
    ],40)

    for s in (1,-1):
        # The paired rims and free-standing tendrils have no backing plate.
        scroll([
            (-.227,.135,.070,.198),(-.264,.249,.069,.188),(-.361,.275,.046,.161),(-.334,.426,.044,.158),
            (-.323,.489,.039,.140),(-.265,.514,.037,.129),(-.289,.594,.036,.126),
            (-.319,.690,.039,.122),(-.229,.731,.041,.122),(-.146,.723,.036,.114),
            (-.064,.714,.039,.115),(-.025,.792,.038,.113),(.060,.745,.034,.108),
            (.164,.686,.035,.115),(.102,.582,.031,.095),(.029,.619,.028,.093),
            (-.021,.646,.023,.084),(.000,.696,.022,.076),(.042,.683,.014,.062)
        ],s,10,True)
        scroll([
            (.051,.137,.081,.192),(.124,.228,.056,.173),(.176,.315,.046,.159),(.146,.416,.040,.145),
            (.119,.507,.036,.145),(.062,.496,.029,.124),(.104,.611,.031,.112),
            (.126,.666,.028,.106),(.098,.715,.024,.092),(.073,.737,.022,.084)
        ],s,10,True)
        # Returning wave and its recurve.
        scroll([
            (-.286,.281,.037,.142),(-.264,.403,.031,.130),(-.251,.538,.036,.125),(-.111,.550,.035,.122),
            (.012,.560,.029,.116),(.078,.450,.031,.120),(.004,.384,.026,.110),
            (-.064,.325,.024,.103),(-.182,.379,.025,.102),(-.153,.449,.024,.092),
            (-.131,.505,.017,.083),(-.065,.464,.018,.087),(-.090,.433,.012,.069)
        ],s,9)
        scroll([
            (-.257,.562,.030,.120),(-.203,.591,.021,.108),(-.065,.560,.024,.102),(-.082,.657,.022,.093),
            (-.093,.722,.021,.102),(-.206,.695,.019,.091),(-.198,.637,.016,.086),
            (-.196,.607,.014,.082),(-.158,.603,.013,.072),(-.153,.629,.009,.062)
        ],s,8)
        # Tapered braces tie the relief to both sides of the central hub.
        scroll([
            (-.166,.205,.059,.176),(-.176,.368,.028,.123),(.085,.278,.032,.137),(.137,.431,.034,.141)
        ],s,12)
        scroll([
            (-.227,.477,.021,.111),(-.266,.574,.024,.106),(-.317,.506,.023,.110),(-.308,.469,.020,.123)
        ],s,8)
        scroll([
            (.004,.505,.018,.100),(.026,.554,.017,.105),(.079,.541,.017,.106),(.114,.483,.019,.130)
        ],s,8)
        # Rounded ends and two small cloisonné seeds on each curling tip.
        for x,y,w,depth in ((-.090,.433,.025,.080),(-.153,.629,.018,.073),(.042,.683,.024,.076)):
            bead((x,s*y,0),(w,w,depth),GOLD,12,8)
            for k in (1,-1):
                bead((x,s*y,k*depth*.91),(.49*w,.49*w,.009),JADE,8,5)

    # An elongated double-faced moon medallion stands slightly proud of the hub.
    front=[(.001,.001,.248,STEEL),(.088,.131,.248,STEEL),
           (.094,.141,.250,LIGHT),(.103,.155,.257,GOLD),
           (.112,.172,.251,PATINA),(.119,.182,.250,GOLD),
           (.133,.203,.254,LIGHT),(.141,.211,.249,GOLD),
           (.160,.228,.220,GOLD),(.173,.239,.161,PATINA)]
    back=[(front[j][0],front[j][1],-front[j][2],front[j-1][3]) for j in range(len(front)-1,0,-1)]
    bezel(-.084,0,front+back+[(.001,.001,-.248,STEEL)],40)
    # A chased crescent on the indigo field with a single displaced jewel.
    for s in (1,-1):
        t=np.linspace(-1,1,35)[:,None]
        q=np.linspace(0,1,6)[None,:]
        xx=-.055-(.111-.044*q)*np.sqrt(1-(.998*t)**2)
        yy=.115*t+np.zeros_like(q)
        zz=s*(.248+.011*np.sin(pi*q)*(1-t*t)+.001)
        mesh(np.stack((xx,yy,zz),axis=-1),[GOLD,LIGHT,LIGHT,LIGHT,GOLD],wrap=(False,False),reverse=s>0)
        bead((-.054,0,.249*s),(.034,.042,.013),GOLD,16,7)
        bead((-.054,0,.258*s),(.025,.033,.014),JADE,16,7)


def generate():
    out.clear()
    for fn in (grip,collar,pommel,guard):
        start=len(out)
        fn()
        print(fn.__name__,sum(len(a) for a in out[start:]))
    triangles=np.concatenate(out,axis=0)
    assert triangles.shape[1:]==(3,7) and len(triangles)<=90000
    assert np.isfinite(triangles).all()
    n=np.linalg.norm(triangles[:,:,3:6],axis=-1)
    assert np.abs(n-1).max()<1e-4, (n.min(),n.max())
    points=triangles[:,:,:3].reshape(-1,3)
    print(len(triangles),'triangles',points.min(0),points.max(0))
    return triangles


if __name__=='__main__':
    generate().tofile(Path(__file__).with_name('hilt.bin'))
