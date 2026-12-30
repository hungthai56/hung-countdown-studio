function secondsLeft(target, now=Date.now()) {
  return Math.max(0, Math.ceil((target-now)/1000));
}
function formatSeconds(s) {
  return [Math.floor(s/3600), Math.floor(s/60)%60, s%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function phaseAt(target, now=Date.now()) {
  const s=secondsLeft(target,now);
  return s===0?'video':s<=15?'final':'countdown';
}
module.exports={secondsLeft,formatSeconds,phaseAt};
