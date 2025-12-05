
export default class Synth {
    constructor(synthctx, master) {

    this.ctx = synthctx;
    
    this.osc = new OscillatorNode(this.ctx);
    this.osc.type = "triangle";

    //adsr
    this.attack = 0.2; 
    this.decay = 0.05; 
    this.sustain = 0.25; 
    this.release = 2; 

    this.adsr = new GainNode(this.ctx);
    this.adsr.gain.value = 0;
    this.maxGain = 0.5;

    //delay node
    this.delay = new DelayNode(this.ctx);
    this.delay.delayTime.value = 0.5;
    
    this.delayGain = new GainNode(this.ctx);
    this.delayGain.gain.value = 0.2; 
     
    //dry signal
    this.osc.connect(this.adsr);

    //delayed signal w/ feedback
    this.osc.connect(this.delay);
    this.delay.connect(this.delayGain);
    this.delayGain.connect(this.delay);  
    this.delay.connect(this.adsr);

    
    this.adsr.connect(master); 

    }
    
    //midi to frequency 
    mtof(note) {
    return 440 * 2 ** ((note - 69) / 12);
    }

    //start
    start(note, velocity = 1, when = this.ctx.currentTime){
      
      const freq = this.mtof(note);
      
      this.osc.frequency.setValueAtTime(freq, when);

      this.osc.start(when);
      
    //reset envelope
    this.adsr.gain.cancelScheduledValues(when);  
    this.adsr.gain.setValueAtTime(this.adsr.gain.value, when);
    //attack
    this.adsr.gain.linearRampToValueAtTime(this.maxGain, when + this.attack);
    //decay
    this.adsr.gain.linearRampToValueAtTime(
         this.maxGain * this.sustain,
         when + this.attack + this.decay
       );
    
    } 

    //stop
    stop(when = this.ctx.currentTime) {
      //reset envelope
      this.adsr.gain.cancelScheduledValues(when);
      this.adsr.gain.setValueAtTime(this.adsr.gain.value, when);
      //release
      this.adsr.gain.linearRampToValueAtTime(0, when + this.release);

        this.osc.stop(when + this.release);

    }

}







