import {totals} from './score.js?v=roundgames1';
export function flipScore({cards=[],modifier=0,double=false,bust=false}={}){
 if(typeof bust!=='boolean'||typeof double!=='boolean')throw Error('Choose valid round options.');
 if(bust)return 0;
 if(!Array.isArray(cards)||cards.length<1||cards.length>7||cards.some(n=>!Number.isInteger(n)||n<0||n>12))throw Error('Enter 1 to 7 number cards, each from 0 to 12.');
 if(new Set(cards).size!==cards.length)throw Error('Repeated numbers bust. Mark Bust, or remove the duplicate saved by Second Chance.');
 if(!Number.isInteger(modifier)||modifier<0||modifier>30||modifier%2)throw Error('Plus-card total must be an even number from 0 to 30.');
 return cards.reduce((a,b)=>a+b,0)*(double?2:1)+modifier+(cards.length===7?15:0);
}
export function saveFlipRound(session,choices,roundId=null){
 if(session.mode!=='flip7')throw Error('Choose a Flip 7 game.');
 if(session.ending&&!roundId)throw Error('Undo or edit a round to change the finished game.');
 if(!Array.isArray(choices)||choices.length!==session.players.length)throw Error('Record every player before saving the round.');
 if(choices.filter(c=>!c.bust&&c.cards?.length===7).length>1)throw Error('Only one player can Flip 7 in a round.');
 const scores=choices.map(flipScore),next=structuredClone(session),id=roundId||crypto.randomUUID();
 if(roundId&&!next.entries.some(e=>e.roundId===roundId))throw Error('Round not found.');
 const entries=choices.map((choice,player)=>({id:crypto.randomUUID(),roundId:id,player,base:scores[player],bonus:0,note:choice.bust?'Bust':choice.cards.length===7?'Flip 7 +15':'',kind:'score',flip:structuredClone(choice)}));
 if(roundId){const start=next.entries.findIndex(e=>e.roundId===roundId);next.entries.splice(start,next.players.length,...entries);}else next.entries.push(...entries);
 const tally=totals(next,false),high=Math.max(...tally);next.ending=high>=200&&tally.filter(n=>n===high).length===1?{finisher:null,remainders:[],finishedAt:new Date().toISOString()}:null;
 next.updatedAt=new Date().toISOString();return next;
}
export function undoFlipRound(session){const next=structuredClone(session),id=next.entries.at(-1)?.roundId;next.entries=next.entries.filter(e=>e.roundId!==id);next.ending=null;next.updatedAt=new Date().toISOString();return next;}
