// Run with: node --test tests/web/voice-codec.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeAdpcm,decodeAdpcm,validVoiceId,TALK_MS} from '../../web/voice.js'

const RATE=8000
const tone=(n,freq,level,start=0)=>Float32Array.from({length:n},(_,i)=>level*Math.sin(2*Math.PI*freq*(start+i)/RATE))
const snr=(a,b)=>{
 let signal=0,noise=0
 for(let i=0;i<a.length;i++){signal+=a[i]**2;noise+=(a[i]-b[i])**2}
 return 10*Math.log10(signal/noise)
}

test('backup voice keeps speech-band tones clear at 4 bits per sample',()=>{
 // Most speech energy is below 1 kHz, where 4-bit ADPCM is clearest.
 for(const [freq,level,floor] of [[220,.5,30],[440,.3,25],[1000,.2,18],[3000,.1,12]]){
  const input=tone(3200,freq,level),bytes=encodeAdpcm(input),output=decodeAdpcm(bytes)
  assert.equal(bytes.length,3+1600)
  assert.equal(output.length,input.length)
  // Skip the first few milliseconds while the step size adapts.
  const quality=snr(input.slice(40),output.slice(40))
  assert.ok(quality>floor,`${freq} Hz SNR ${quality.toFixed(1)} dB`)
 }
})

test('each backup message decodes on its own, so a lost message never garbles the next',()=>{
 const state={index:0},first=encodeAdpcm(tone(3200,440,.4),state),second=encodeAdpcm(tone(3200,440,.4,3200),state)
 assert.ok(state.index>0)
 const alone=decodeAdpcm(second)
 assert.ok(snr(tone(3200,440,.4,3200),alone)>18)
 assert.deepEqual(Array.from(decodeAdpcm(first)).length,3200)
})

test('a backup message fits the room message limit with room to spare',()=>{
 const bytes=encodeAdpcm(tone(3200,440,.9))
 const message=JSON.stringify({t:'v',k:'a',b:12,n:300,f:3,d:Buffer.from(bytes).toString('base64')})
 assert.ok(message.length<2300,message.length)
})

test('odd and even chunk lengths decode to the same length',()=>{
 for(const n of [1,2,3,800,801,3199,3200])assert.equal(decodeAdpcm(encodeAdpcm(tone(n,440,.3))).length,n)
})

test('loud and silent input stay in range',()=>{
 const loud=Float32Array.from({length:800},(_,i)=>i%2?1.5:-1.5)
 for(const v of decodeAdpcm(encodeAdpcm(loud)))assert.ok(v>=-1&&v<1)
 for(const v of decodeAdpcm(encodeAdpcm(new Float32Array(800))))assert.ok(Math.abs(v)<.001)
})

test('voice IDs are 10 room-code characters',()=>{
 assert.ok(validVoiceId('ABCDEFGH23'))
 for(const bad of ['abcdefgh23','ABCDEFGH2','ABCDEFGH231','ABCDEFGHI1',null,7])assert.ok(!validVoiceId(bad))
})

test('a mic left on stops by itself after 2 minutes',()=>{
 // The browser test shortens this limit, and the stop message names 2 minutes.
 assert.equal(TALK_MS,120000)
})
