"""Moonblade • original stereo effects, generated at native film timing.
Run: python audio.py.  No samples, music, speech or network dependencies.
"""
from pathlib import Path
import wave
import numpy as np
from scipy import signal

S = 48_000
N = 9*S
FR = 800
rng = np.random.default_rng(843341)
mix = np.zeros((N, 2), np.float64)

def grid(seconds):
    return np.arange(round(seconds*S), dtype=np.float64)/S

def envelope(t, attack, decay):
    return (1-np.exp(-t/max(attack,1.e-6)))*np.exp(-t/decay)

def peak(y):
    return np.max(np.abs(y)) + 1.e-12

def normalize(y):
    return y/peak(y)

def noise(t, lo, hi):
    filt = signal.butter(3, (lo,hi), btype='bandpass', fs=S, output='sos')
    return normalize(signal.sosfilt(filt,rng.normal(size=len(t))))

def drop(y, time, level, side=0, width=0.0, start_sample=None):
    """Constant power motion with tiny, asymmetric acoustic reflections."""
    at = round(S*time) if start_sample is None else int(start_sample)
    y = y[:N-at]
    span = len(y)
    pan = np.clip(side, -.99, .99)
    angle = (pan+1)*(np.pi/4)
    out = (normalize(y)*level)[:,None]*np.column_stack((
        np.broadcast_to(np.cos(angle),span),np.broadcast_to(np.sin(angle),span)))
    mix[at:at+span] += out
    if width:
        for n,amp in ((153,.144),(311,.084),(692,.062),(1326,.049),(1852,.041)):
            for ch in range(2):
                st = at+n+int(rng.integers(-36,36))
                m = min(N-st,span)
                if m>0:
                    mix[st:st+m,ch] += out[:m,1-ch]*amp*width

def modes(t, bank, scale=1, decay=1, attack=.00015, drift=0, split=.21):
    """Inharmonic bending modes, a slight glancing detune and doublets."""
    y = np.zeros_like(t)
    for base, amp, damp in bank:
        f = base*scale
        if f > 19300: continue
        osc = 2*np.pi*f*(t + drift*.032*(1-np.exp(-t/.032)))
        ph = rng.uniform(-np.pi,np.pi)
        motion = np.sin(osc+ph)
        if split:
            motion += split*np.sin(osc+2*np.pi*rng.uniform(3,11)*t+ph+1)
        y += amp*motion*envelope(t,attack,decay*damp)
    return normalize(y)

# Independent physical objects. Tuples are frequency, radiating weight and
# mechanical damping time (1/e). No equal temperament or pitch grid is used.
EDGE = [(1304,.20,.092),(2422,.64,.18),(3674,1,.139),(5425,.59,.096),
        (7280,.43,.069),(9371,.20,.041),(12808,.15,.019)]
BRASS = [(549,.14,.14),(1038,.52,.167),(1918,.93,.178),(3117,.53,.117),
         (4143,.42,.099),(5513,.28,.058),(7137,.13,.041),(9902,.06,.026)]
STEEL = [(222,.37,.077),(353,.46,.124),(613,.55,.125),(862,.34,.138),
         (1126,.75,.212),(1767,.59,.257),(2231,.54,.184),(2952,.78,.197),
         (3876,.42,.138),(4868,.33,.076),(6309,.46,.047),(8567,.27,.038),
         (9778,.14,.027),(13471,.11,.019)]
RIVET = [(521,.24,.021),(1307,.54,.035),(2136,.65,.041),(3385,1,.032),
         (5347,.62,.028),(7281,.33,.022),(10900,.22,.008)]
GUARD = [(225,.55,.056),(394,.57,.079),(741,1,.093),(1032,.78,.094),
         (1378,.55,.089),(2060,.62,.062),(3173,.34,.066),(5237,.23,.046),
         (7547,.19,.032),(10726,.14,.021)]

def chink(at, level, pan, scale=1, decay=1, bank=RIVET, width=1, drift=.009):
    t = grid(max(b[-1] for b in bank)*decay*6.5)
    m = modes(t,bank,scale,decay,drift=drift)
    crack = noise(t,2950,15000)*envelope(t,.00009,.0038*decay)
    tap = noise(t,450,2700)*envelope(t,.00004,.0027*decay)
    y = .87*m+.54*crack+.29*tap
    y[0] = .068*peak(y)
    drop(y,at,level,pan,width)

def wind(at, length, level, p, q, low, high, arc=.5, sharp=1.0, width=1):
    """Filtered Doppler sweep with the near point at arc."""
    t = grid(length)
    u = t/length
    progress = .5+.5*np.tanh((u-arc)*5.3)
    amp = np.sin(np.pi*u)**1.2 * np.exp(-((u-arc)*3.6*sharp)**2)
    body = noise(t,low,high)
    upper = noise(t,high,min(17000,high*4))
    breath = body*(1.25-.54*progress)+.46*upper*(1-progress)
    drop(breath*amp,at,level,p+(q-p)*progress,width)

def scrape(at,length,level,pan0,pan1,scale=1,arc=.49):
    """A textured stream of irregular microcontacts exciting a steel edge."""
    t = grid(length)
    u = t/length
    progress = .5+.5*np.tanh((u-arc)*5.1)
    a = np.exp(-((u-arc)*4.5)**2)*np.sin(np.pi*u)**.7
    # Dry, fractal asperities and the changing angle of glancing contact.
    teeth = .26+.87*np.abs(noise(t,37,141))+.48*np.abs(noise(t,217,714))
    drive = noise(t,1300,14300)*teeth
    y = np.zeros_like(t)
    for hz, weight, Q in ((1280,.87,8),(2557,1,24),(3329,1,50),
                          (4970,.72,24),(6613,.62,24),(8918,.25,16)):
        b,a1 = signal.iirpeak(hz*scale,Q,fs=S)
        y += weight*signal.lfilter(b,a1,drive)
    # Squeal follows speed at the passing edge, not a fixed note.
    glide = np.cumsum((1.04-.136*progress)*scale*(1+.021*noise(t,18,77)))/S
    y += .089*np.sin(2*np.pi*glide*3382)*teeth
    y += .41*drive + .28*noise(t,470,2640)
    drop(y*a,at,level,pan0+(pan1-pan0)*progress,.76)

def seam(at,size,pan,scale,body=1):
    """Crack opening, followed by a brittle recoil."""
    t = grid(.155)
    n = noise(t,780,12700)*envelope(t,.00004,.007)
    n += .48*noise(t,212,1050)*envelope(t,.00014,.013)*body
    n += .37*modes(t,RIVET,scale,.51,drift=.031)
    drop(n,at,size,pan,.58)
    for k in range(3):
        chink(at+rng.uniform(.006,.036),size*rng.uniform(.11,.3),
              pan+rng.uniform(-.107,.18),scale*rng.uniform(.8,1.57),.38)

def weight(at, level, pan, heavy=False):
    t = grid(.56 if heavy else .31)
    a = 52 if heavy else 79
    # Very short frequency drop from transient into resonating mass.
    osc = np.sin(2*np.pi*(a*t+135*.016*(1-np.exp(-t/.016)))+.42)
    osc *= envelope(t,.0008,.063 if heavy else .038)
    y = .79*osc+noise(t,66,286)*envelope(t,.0007,.06)
    y += .38*noise(t,255,904)*envelope(t,.00007,.022)
    drop(y,at,level,pan,.24)

# Frames 0–61. A thin edge catches moonlight, racing toward the point.
wind(.035,.99,.039,-.69,.68,500,4200,.68,.9)
scrape(.18,.88,.069,-.7,.76,.96,.746)
chink(.957,.195,.62,1.05,1.35,EDGE,1.2)
chink(.978,.059,.65,1.35,.82,EDGE)

# 1.02–2.09. Cracks propagate from the tip, glinting shards drift right.
wind(1.006,1.085,.069,-.22,.87,120,830,.53,.64)
for i,(at,level) in enumerate(((1.042,.195),(1.137,.086),(1.221,.117),(1.364,.189),
                                (1.395,.06),(1.572,.147),(1.629,.078),(1.762,.196),
                                (1.905,.095),(1.991,.078))):
    pan = .86-i*.127
    seam(at,level,pan,rng.uniform(.81,1.38))
    if i in (0,3,7):
        chink(at+.012,.068,pan,rng.uniform(.8,1.05),.55,STEEL)
        wind(at-.013,.238,.071,pan,.9,830,4230,.34,1.17)
for at in (1.123,1.493,1.789):
    scrape(at,.272,.061,-.02,.92,rng.uniform(.82,1.2),.45)

# Frames 126–196. Two shards cross the listener on opposite trajectories.
wind(2.12,.596,.262,.97,-.95,132,841,.52,1.33)
scrape(2.19,.51,.207,.96,-.98,.88,.47)
chink(2.431,.076,-.13,.89,.6,EDGE)
wind(2.557,.578,.231,-.94,.91,73,526,.469,1.22)
scrape(2.596,.531,.176,-.88,.86,.67,.44)
chink(2.844,.092,.032,.82,.68,BRASS)
wind(2.892,.413,.038,.28,.88,540,3500,.35,1)

# Golden inlay rotates more slowly and briefly presents its thin edge.
wind(3.265,1.202,.092,.774,-.69,226,930,.558,.76)
scrape(3.336,1.087,.073,.81,-.72,.62,.638)
chink(3.551,.073,.56,1.127,1.33,BRASS)
chink(4.126,.15,-.34,.943,1.01,BRASS,1.29)
chink(4.155,.041,-.41,1.526,.44,EDGE)
wind(4.028,.459,.052,-.22,-.91,720,5400,.38,1.2)

# Exact silence is enforced after room reflections. The first recall fleck
# begins at sample 271200.
chink(5.656,.171,-.44,1.205,1.18,EDGE,1.16)
wind(5.74,1.614,.131,-.74,.43,93,789,.81,.53)
scrape(5.97,1.318,.085,-.62,.49,.83,.74)
# Acceleration, irregular spacing, and position following the blade.
for k in range(21):
    u = k/20
    at = 5.766 + 1.48*(1-(1-u)**1.34) + rng.uniform(-.014,.014)
    if abs(at-6.83333)<.052: continue
    x = -.64+1.27*u+rng.uniform(-.11,.11)
    v = (.049+.085*u)*rng.uniform(.65,1.09)
    chink(at,v,x,rng.uniform(.71,1.53),rng.uniform(.51,1.21))
    seam(at+.012,.41*v,x,rng.uniform(.81,1.38))
    if k%3==0:
        wind(at-.067,.131,v*.51,-np.sign(x)*.84,x,826,3770,.43,1.38)
chink(410/60,.252,.247,.912,1.34,BRASS,1.48)
weight(410/60,.104,.17)
chink(410/60+.006,.094,.29,1.49,.85,BRASS)
# Final six small fragments pull in, leaving a tiny breath before contact.
wind(7.222,.209,.218,-.62,.09,217,1640,.72,.88)
for i,frame in enumerate((437,439,440.5,442,443.4,444.3)):
    x = .52+.06*i
    chink(frame/60,.068+i*.011,x,rng.uniform(.84,1.48),.37)

def strike(frame,small=False):
    """Layered metal collision. First transient begins exactly at frame*800."""
    at = frame/60
    p = -.56 if small else .072
    t = grid(.133)
    # Leading bite has a definite sample, then noise from the contact patch.
    y = noise(t,1200,14500)*np.exp(-t/.0052) + .60*noise(t,270,1900)*np.exp(-t/.0121)
    y[0] = .99*peak(y)
    drop(y,at,.415 if small else .844,p,.48,start_sample=frame*FR)
    weight(at,.278 if small else .701,p*.46,not small)
    # Rigid-body impulse radiated through the blade and hilt.
    t = grid(.20)
    hammer = np.sin(2*np.pi*(141*t + .91*(1-np.exp(-t/.008))))
    hammer += .61*np.sin(2*np.pi*(257*t + .64*(1-np.exp(-t/.012))))
    hammer += .42*np.sin(2*np.pi*473*t)
    hammer *= envelope(t,.00048,.015 if small else .029)
    drop(hammer,at,.221 if small else .442,p*.83,.71)
    t = grid(.66 if small else 1.566)
    bell = modes(t,GUARD if small else STEEL,1,.93 if small else 1.10,
                 .00005,.014,.33)
    drop(bell,at,.487 if small else .727,p,.94)
    # Flutter in the air leaving the two faces of the blade.
    for direction in (-1,1):
        side = direction*(.52 if small else .84)
        t = grid(.238 if small else .47)
        y = noise(t,147,1550)*envelope(t,.0018,.029 if small else .046)
        y += .61*noise(t,1020,8800)*envelope(t,.0008,.017 if small else .033)
        drop(y,at+.0014,.161 if small else .409,side,.58)
    if not small:
        # Late, quieter sympathetic length of steel sustains the silver tail.
        t = grid(1.56)
        ring = modes(t,[(889,.34,.175),(1863,.78,.297),(2711,.73,.247),
                     (3548,.68,.33),(5771,.54,.196),(8322,.29,.132)],attack=.0045,split=.31)
        drop(ring,at+.0025,.154,-.248,1.46)
        chink(at+.011,.166,.33,.91,.79,EDGE,.73)
    else:
        chink(at+.007,.102,-.67,.732,.56,BRASS,.7)
strike(446)
strike(457,True)

# Diffuse first reflections and high-frequency air loss. Causal processing
# preserves both frame-accurate transients and the clean interruption.
for ch in range(2):
    t = grid(.78)
    ir = (noise(t,170,5100)*np.exp(-t/.108)+noise(t,70,1570)*np.exp(-t/.148))
    ir *= 1-np.exp(-t/.015)
    ir /= np.linalg.norm(ir)
    delay = round(S*(.021+.006*ch))
    mix[delay:,ch] += .132*signal.oaconvolve(mix[:,ch],ir,mode='full')[:N-delay]
    mix[:,ch] = signal.sosfilt(signal.butter(2,28,'highpass',fs=S,output='sos'),mix[:,ch])

# Soft-knee bus saturation controls peaks without any look-ahead/pre-echo.
mix[:] = np.tanh(mix*1.63)
mix *= .885/peak(mix)
mix[round(4.373*S):216000] *= np.cos(np.linspace(0,np.pi/2,216000-round(4.373*S)))[:,None]**2
mix[216000:271200] = 0
mix[-7200:] *= np.cos(np.linspace(0,np.pi/2,7200))[:,None]**2
pcm = np.rint(mix*32767).astype('<i2')
assert pcm.shape==(432000,2) and not pcm[216000:271200].any()
with wave.open(str(Path('sfx.wav')), 'wb') as wf:
    wf.setparams((2,2,S,N,'NONE','not compressed'))
    wf.writeframes(pcm.tobytes())
print('sfx.wav  48000 Hz / stereo / 16-bit  |  432000 frames  |  silent [216000,271200)')
for a,b in zip([0,.95,1.02,2.09,3.28,4.5,5.65,5.75,410/60,7.28,446/60,457/60,8.05,8.67],
               [.95,1.02,2.09,3.28,4.5,5.65,5.75,410/60,7.28,446/60,457/60,8.05,8.67,9]):
    z = mix[round(a*S):round(b*S)]
    print('%7d-%7d  peak %6.1f dBFS  rms %6.1f dBFS'%(round(a*S),round(b*S),
          20*np.log10(peak(z)),10*np.log10(np.mean(z*z)+1.e-22)))
