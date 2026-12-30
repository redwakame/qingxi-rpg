const sound = (() => {
  const volumes = { cavern:.27,brush:.24,woodwalk:.22,stonewalk:.22,tidecut:.32,edge:.27,parry:.31,counter:.27,stillwater:.29,bottle:.23, coins:.33,critical:.245,dodge:.3,guard:.235,heal:.3,slash1:.24,slash2:.23,stone:.3,water:.3,wolf:.29, step: .18, door: .4, meow: .45, purr: .4, page: .35,
    select: .23, jade: .4, bird: .26, river: .12 };
  const clips = new Map();
  let active = false, muted = false, place = '', context, fade, nextStrike = 0;

  let knocks=[];
  function stopWheel(){
    for(const id of knocks)clearTimeout(id);
    knocks=[];
  }
  function wheel(){
    stopWheel();
    if(!active||muted)return;
    play('water',.12);
    for(let i=0;i<8;i++)knocks.push(setTimeout(()=>{
      if(muted)return;
      if(context?.state!=='running'){play('step',i===7?.42:.12);return}
      const now=context.currentTime;
      for(const [freq,volume] of [[i===7?138:235,.085],[i===7?364:516,.04],[872,.017]]){
        const tone=context.createOscillator(),gain=context.createGain();
        tone.frequency.value=freq;
        gain.gain.setValueAtTime(volume*(i===7?1.75:.65),now);
        gain.gain.exponentialRampToValueAtTime(.00001,now+(i===7?.36:.15));
        tone.connect(gain);gain.connect(context.destination);tone.start(now);tone.stop(now+.4);
      }
    },120+i*290));
  }

  function clip(name) {
    if (!clips.has(name)) {
      const audio = new Audio('sound/' + name + '.mp3');
      audio.loop = name === 'river';
      audio.volume = audio.loop ? 0 : volumes[name];
      clips.set(name, audio);
    }
    return clips.get(name);
  }

  function start(audio) {
    audio.play()?.catch(() => {});
  }

  function ambience() {
    clearInterval(fade);
    if (!active || muted) return;
    const target = place === 'river' ? volumes.river : place === 'town' ? .045 : 0;
    if (!target && !clips.has('river')) return;
    const water = clip('river');
    if (target && water.paused) start(water);
    fade = setInterval(() => {
      const delta = target - water.volume;
      if (Math.abs(delta) <= .006) {
        water.volume = target;
        if (!target) water.pause();
        clearInterval(fade);
      } else water.volume += Math.sign(delta) * .006;
    }, 40);
  }

  function play(name, volume = volumes[name]) {
    if (!active || muted || !Object.hasOwn(volumes, name)) return;
    if (name === 'river') return ambience();
    const audio = clip(name);
    if (!audio.paused && audio.currentTime < .075) return;
    audio.volume = volume;
    if(['slash1','slash2','edge','tidecut','parry','counter','guard'].includes(name)){
      audio.preservesPitch=false;audio.playbackRate=.957+Math.random()*.086;
    }
    audio.currentTime = 0;
    start(audio);
  }

  return {
    wheel,stopWheel,
    enable() {
      if (!active) {
        active = true;
        try {
          context = new (window.AudioContext || window.webkitAudioContext)();
        } catch { /* Media elements work without Web Audio. */ }
        ambience();
        window.music?.refresh();
      }
      if (!muted && context?.state === 'suspended') context.resume().catch(() => {});
    },
    mute(value) {
      muted = !!value;
      if (muted) {
        stopWheel();clearInterval(fade);
        for (const audio of clips.values()) audio.pause();
        if (clips.has('river')) clip('river').volume = 0;
        context?.suspend().catch(() => {});
      } else {
        context?.resume().catch(() => {});
        ambience();
      }
    },
    play,
    scene(name) {
      if (place === name) return;
      place = name;
      ambience();
    },
    get context(){return context},
    step(material,run,foot) {
      if (!active || muted) return;
      if (!SurfaceSound.play(context,material,run,foot)) play('step', material==='wood' ? .13 : .18);
    },
    forge(distance) {
      if (muted || place !== 'town' || !(distance < 120) || context?.state !== 'running') return;
      const now = context.currentTime;
      if (now < nextStrike) return;
      nextStrike = now + 2.6 + Math.random() * 1.8;
      const strength = .065 * (1 - Math.max(0, distance) / 120);
      for (const [hz, level, duration] of [[745, 1, .22], [1783, .6, .48], [3147, .4, .13]]) {
        const tone = context.createOscillator(), gain = context.createGain();
        tone.frequency.value = hz;
        gain.gain.setValueAtTime(strength * level, now);
        gain.gain.exponentialRampToValueAtTime(.00001, now + duration);
        tone.connect(gain).connect(context.destination);
        tone.start(now);
        tone.stop(now + duration);
      }
    }
  };
})();
