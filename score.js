export const MODES = ['qwirkle', 'scrabble', 'flip7', 'phase10', 'skyjo'];
export function validatePoints(value, max = 9999) {
  if (!Number.isInteger(value) || value < 0 || value > max) throw new Error(`Enter a whole number from 0 to ${max}.`);
  return value;
}
export function createSession(mode, names) {
  if (!MODES.includes(mode)) throw new Error('Choose a supported game.');
  if (!Array.isArray(names) || names.length < 2) throw new Error('Add at least two players.');
  return {id:crypto.randomUUID(),mode,players:names.map((name,index)=>({name:String(name).trim().slice(0,24)||`Player ${index+1}`})),entries:[],currentPlayer:0,ending:null,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
}
export function entryScore(mode, base, bonus = 0) {
  if(mode==='skyjo'){if(!Number.isInteger(base)||base< -24||base>288||bonus!==0)throw Error('Invalid Skyjo score.');return base;}
  validatePoints(base);validatePoints(bonus,12);
  if(mode==='phase10'){if(base>250||base%5||bonus)throw Error('Invalid Phase 10 score.');return base;}
  if (mode==='scrabble' && bonus>1) throw new Error('A turn can have one bingo bonus.');
  if(mode==='flip7'){if(bonus)throw Error('Flip 7 bonuses are calculated from the cards.');return base;}
  return base + bonus*(mode==='qwirkle'?6:50);
}
export function addEntry(session, {base=0,bonus=0,note='',kind='score'}) {
  if (session.ending) throw new Error('Reopen the game before adding a turn.');
  if (!['score','pass','exchange'].includes(kind)) throw new Error('Choose a valid turn type.');
  if (kind!=='score' && (base!==0||bonus!==0)) throw new Error('A pass or tile exchange scores zero.');
  entryScore(session.mode,base,bonus);
  const next=structuredClone(session);
  next.entries.push({id:crypto.randomUUID(),player:next.currentPlayer,base,bonus,note:String(note).trim().slice(0,100),kind});
  next.currentPlayer=(next.currentPlayer+1)%next.players.length;next.updatedAt=new Date().toISOString();return next;
}
export function editEntry(session,id,{base,bonus,note,player}) {
  const next=structuredClone(session),entry=next.entries.find(e=>e.id===id);
  if (!entry) throw new Error('That turn could not be found.');
  entryScore(next.mode,base,bonus);
  if (!Number.isInteger(player)||!next.players[player]) throw new Error('Choose a player.');
  Object.assign(entry,{base,bonus,note:String(note).trim().slice(0,100),player,kind:base||bonus?'score':entry.kind});
  next.updatedAt=new Date().toISOString();return next;
}
export function undo(session) {
  const next=structuredClone(session);
  if (next.ending) next.ending=null;
  else if (next.entries.length) next.currentPlayer=next.entries.pop().player;
  next.updatedAt=new Date().toISOString();return next;
}
export function finish(session,{finisher=null,remainders=[]}={}) {
  if (session.ending) throw new Error('This game is already finished.');
  if (finisher!==null&&(!Number.isInteger(finisher)||!session.players[finisher])) throw new Error('Choose a valid finishing player.');
  if (session.mode==='scrabble') {
    if (remainders.length!==session.players.length) throw new Error('Enter remaining tile values for every player.');
    remainders.forEach(n=>validatePoints(n,999));
    if (finisher!==null&&remainders[finisher]!==0) throw new Error('The player who went out must have no tile value remaining.');
  }
  const next=structuredClone(session);next.ending={finisher,remainders:session.mode==='scrabble'?[...remainders]:[],finishedAt:new Date().toISOString()};next.updatedAt=new Date().toISOString();return next;
}
export function totals(session,withEnding=true) {
  const result=session.players.map(()=>0);
  session.entries.forEach(e=>result[e.player]+=entryScore(session.mode,e.base,e.bonus));
  if (withEnding&&session.ending) {
    const {finisher,remainders}=session.ending;
    if (session.mode==='qwirkle') {if (finisher!==null) result[finisher]+=6;}
    else if(session.mode==='scrabble') {remainders.forEach((n,i)=>result[i]-=n);if(finisher!==null)result[finisher]+=remainders.reduce((sum,n)=>sum+n,0);}
  }
  return result;
}
export function winners(session) {
  if(['skyjo','phase10'].includes(session.mode)){if(session.roundWinners?.length)return [...session.roundWinners];const values=totals(session);let eligible=values.map((_,i)=>i);if(session.mode==='phase10'){const highest=Math.max(...(session.phases||values.map(()=>1)));eligible=eligible.filter(i=>(session.phases?.[i]||1)===highest);}const low=Math.min(...eligible.map(i=>values[i]));return eligible.filter(i=>values[i]===low);}
  const scores=totals(session),max=Math.max(...scores),tied=scores.flatMap((n,i)=>n===max?[i]:[]);
  if (session.mode==='scrabble'&&session.ending&&tied.length>1){const raw=totals(session,false),best=Math.max(...tied.map(i=>raw[i]));return tied.filter(i=>raw[i]===best);}
  return tied;
}
