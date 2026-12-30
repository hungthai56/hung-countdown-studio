const {test}=require('node:test');
const assert=require('node:assert/strict');
const {secondsLeft,formatSeconds,phaseAt}=require('./countdown.cjs');
const t=Date.parse('2027-01-01T00:00:00+07:00');
test('Vietnam midnight boundary and final 15 seconds',()=>{
 assert.equal(phaseAt(t,t-15001),'countdown');
 assert.equal(phaseAt(t,t-15000),'final');
 for(let n=15;n>=1;n--) {
  assert.equal(secondsLeft(t,t-n*1000),n);
  assert.equal(secondsLeft(t,t-n*1000+999),n);
 }
 assert.equal(phaseAt(t,t-1),'final');
 assert.equal(phaseAt(t,t),'video');
 assert.equal(secondsLeft(t,t+5000),0);
});
test('absolute time catches up after lag, and handles long durations',()=>{
 assert.equal(secondsLeft(t,t-7200000),7200);
 assert.equal(secondsLeft(t,t-2300),3);
 assert.equal(formatSeconds(90061),'25:01:01');
 assert.equal(formatSeconds(15),'00:00:15');
});
