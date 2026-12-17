export const PHASES=['2 sets of 3','1 set of 3 + 1 run of 4','1 set of 4 + 1 run of 4','1 run of 7','1 run of 8','1 run of 9','2 sets of 4','7 cards of one colour','1 set of 5 + 1 set of 2','1 set of 5 + 1 set of 3'];
export function skyjoScores(points,finisher){
 if(!Array.isArray(points)||points.length<2||points.some(n=>!Number.isInteger(n)||n< -24||n>144))throw Error('Enter each grid total as a whole number from −24 to 144.');
 if(!Number.isInteger(finisher)||finisher<0||finisher>=points.length)throw Error('Choose who revealed their last card.');
 return points.map((n,i)=>i===finisher&&n>0&&points.some((other,j)=>j!==i&&other<=n)?n*2:n);
}
function rebuild(session,rounds){
 const next=structuredClone(session),n=next.players.length,scores=Array(n).fill(0),phases=Array(n).fill(1);let tie=[],win=[];next.entries=[];
 for(const round of rounds){
  if(win.length)throw Error('This correction ends the game before a later round. Undo later rounds before making this correction.');
  const {choices,finisher}=round;if(!Array.isArray(choices)||choices.length!==n||!Number.isInteger(finisher)||finisher<0||finisher>=n)throw Error('Record every player and choose the round-ending player.');
  let values;
  if(next.mode==='skyjo')values=skyjoScores(choices.map(c=>c.points),finisher);
  else{
   if(choices.some(c=>!Number.isInteger(c.points)||c.points<0||c.points>250||c.points%5||typeof c.completed!=='boolean'))throw Error('Phase 10 penalties must be multiples of 5 from 0 to 250.');
   if(choices[finisher].points!==0||!choices[finisher].completed)throw Error('The player who went out must complete their phase and score zero.');
   if(tie.length&&choices.some((c,i)=>!tie.includes(i)&&(c.points!==0||c.completed)))throw Error('Only tied players participate in the playoff.');
   if(tie.length&&!tie.includes(finisher))throw Error('Only the tied Phase 10 players take part in the playoff.');
   values=choices.map(c=>c.points);
  }
  choices.forEach((c,i)=>{const before=phases[i];scores[i]+=values[i];if(next.mode==='phase10'&&c.completed)phases[i]=Math.min(11,phases[i]+1);next.entries.push({id:round.id+'-'+i,roundId:round.id,player:i,base:values[i],bonus:0,kind:'score',note:next.mode==='skyjo'?(values[i]!==c.points?`${c.points} doubled to ${values[i]}`:'Grid total '+c.points):`Phase ${Math.min(before,10)} ${c.completed?'completed':'not completed'}`,roundData:{...c,phase:Math.min(before,10),finisher:i===finisher}});});
  if(next.mode==='skyjo'){if(scores.some(x=>x>=100)){const low=Math.min(...scores);win=scores.flatMap((v,i)=>v===low?[i]:[]);}}
  else if(tie.length)win=[finisher];
  else{const finished=phases.flatMap((v,i)=>v===11?[i]:[]);if(finished.length){const best=Math.min(...finished.map(i=>scores[i]));const eligible=finished.filter(i=>scores[i]===best);if(eligible.length===1)win=eligible;else tie=eligible;}}
 }
 next.rounds=structuredClone(rounds);next.phases=phases;next.phaseTie=tie;next.roundWinners=win;next.ending=win.length?{finisher:null,remainders:[],finishedAt:new Date().toISOString()}:null;next.updatedAt=new Date().toISOString();return next;
}
export function saveRound(session,choices,finisher,id=null){
 if(!['phase10','skyjo'].includes(session.mode))throw Error('Choose Phase 10 or Skyjo.');if(session.ending&&!id)throw Error('This game is finished. Edit or undo a round.');
 const rounds=structuredClone(session.rounds||[]),round={id:id||crypto.randomUUID(),choices,finisher};if(id){const index=rounds.findIndex(r=>r.id===id);if(index<0)throw Error('Round not found.');rounds[index]=round;}else rounds.push(round);return rebuild(session,rounds);
}
export function undoRound(session){return rebuild(session,(session.rounds||[]).slice(0,-1));}
