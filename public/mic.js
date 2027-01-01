// Runs on the sound thread of the phone: cuts what the microphone hears into pieces of 40 milliseconds, with 16,000 numbers a second.
registerProcessor('mic', class extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / 16000; this.at = this.n = this.last = 0; this.box = new Float32Array(640); this.port.onmessage = () => { this.off = true; }; }
  process([[x]]) {
    if (this.off || !x) return !this.off;
    for (; this.at < x.length; this.at += this.step) { const i = Math.floor(this.at), a = i ? x[i - 1] : this.last; this.box[this.n++] = a + (x[i] - a) * (this.at - i); if (this.n === 640) { this.port.postMessage(this.box); this.n = 0; } }
    this.at -= x.length; this.last = x[x.length - 1]; return true;
  }
});
