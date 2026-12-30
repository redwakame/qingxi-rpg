// One trigger per foot contact. The game owns the context and mute state.
const SurfaceSound = (() => {
  const noise = new WeakMap();
  const ground = {
    stone: { body: 144, tail: .070, grain: 2550, scrape: .048, grit: .085 },
    wood:  { body: 198, tail: .112, grain: 1320, scrape: .061, grit: .063 },
    dirt:  { body: 104, tail: .078, grain:  880, scrape: .142, grit: .125 }
  };

  function play(context, material, run, foot) {
    if (!context || (context.state !== 'running' && !context.startRendering)) return false;
    const p = Object.hasOwn(ground, material) ? ground[material] : ground.stone;
    const now = context.currentTime;
    const pitch = (foot ? .965 : 1.035) * (.98 + Math.random() * .04);
    const force = (run ? 1.26 : 1) * (.93 + Math.random() * .12);
    if (!noise.has(context)) {
      const buf = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.set(context, buf);
    }
    function envelope(at, peak, duration) {
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(peak * force, at + .004);
      gain.gain.exponentialRampToValueAtTime(.00001, at + duration);
      gain.connect(context.destination);
      return gain;
    }

    const heel = context.createOscillator();
    heel.frequency.setValueAtTime(p.body * pitch * 1.4, now);
    heel.frequency.exponentialRampToValueAtTime(p.body * pitch * .68, now + p.tail);
    heel.connect(envelope(now, material === 'wood' ? .054 : .043, p.tail));
    heel.start(now);
    heel.stop(now + p.tail);

    const sole = context.createBufferSource();
    sole.buffer = noise.get(context);
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = .82;
    band.frequency.value = p.grain * pitch;
    const toe = now + (run ? .009 : .016);
    sole.connect(band).connect(envelope(toe, p.grit, p.scrape));
    sole.start(toe, Math.random() * .8, p.scrape);
    return true;
  }
  return { play };
})();
