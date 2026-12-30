class EchoCue {
 constructor(onPulse) {
  this.onPulse = onPulse;
  this.timers = [];
  this.voices = new Set();
  this.active = null;
 }

 play(pattern, ac, muted) {
  this.stop();
  if (!/^[LS]{1,5}$/.test(pattern)) return;
  const audible = ac && !muted && ac.state !== 'closed';
  if (audible && ac.state === 'suspended') ac.resume().catch(() => {});
  let delay = 0;
  for (const [i, kind] of [...pattern].entries()) {
   const duration = kind === 'L' ? 435 : 125;
   this.timers.push(setTimeout(() => {
    this.active = [i, kind];
    if (audible && ac.state === 'running') this.knock(ac, duration / 1000);
    this.onPulse(i, kind, true);
   }, delay));
   this.timers.push(setTimeout(() => {
    this.active = null;
    this.onPulse(i, kind, false);
   }, delay + duration));
   delay += duration + 190;
  }
 }

 knock(ac, duration) {
  const t = ac.currentTime;
  // The high partials die away at impact, leaving the hollow body ringing.
  const base = duration > .2 ? 238 : 334;
  for (const [ratio, peak, decay] of [
   [1, .21, duration], [1.53, .12, duration * .56],
   [2.74, .075, .056], [5.13, .045, .019]
  ]) {
   const osc = ac.createOscillator();
   const env = ac.createGain();
   osc.frequency.setValueAtTime(base * ratio * 1.13, t);
   osc.frequency.exponentialRampToValueAtTime(base * ratio, t + .012);
   env.gain.setValueAtTime(0, t);
   env.gain.linearRampToValueAtTime(peak, t + .002);
   env.gain.exponentialRampToValueAtTime(peak * .04, t + decay * .85);
   env.gain.linearRampToValueAtTime(0, t + decay);
   osc.connect(env);
   env.connect(ac.destination);
   this.voices.add(osc);
   osc.onended = () => {
    this.voices.delete(osc);
    osc.disconnect();
    env.disconnect();
   };
   osc.start(t);
   osc.stop(t + decay);
  }
 }

 stop() {
  for (const timer of this.timers) clearTimeout(timer);
  this.timers.length = 0;
  for (const osc of this.voices) {
   osc.disconnect();
   osc.stop();
  }
  this.voices.clear();
  const pulse = this.active;
  this.active = null;
  if (pulse) this.onPulse(...pulse, false);
 }
}
