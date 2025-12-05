
import Synth from "./synth.js";
import MIDIengine from "./midi.js";

//synth audio context 
const synthctx = new AudioContext();

//master gain  
const master = new GainNode(synthctx);
master.gain.value = 1; 
master.connect(synthctx.destination);

//polyphony mapping 
const voices = {};

// MIDI engine
const midi = new MIDIengine();


//callbacks 
midi.onNoteOn = function (note, velocity) {
   if (!voices[note]){
      let voice = new Synth(
         synthctx,
         master
      );
      voices[note] = voice;
      voices[note].start(note, velocity);
   }  
};

 midi.onNoteOff = function (note) {
   if (voices[note]) {
      voices[note].stop();
      delete voices[note];
   }
 };




