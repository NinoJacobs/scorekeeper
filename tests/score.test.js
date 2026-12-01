import {test} from 'node:test';import assert from 'node:assert/strict';
import {createSession,addEntry,editEntry,undo,finish,totals,winners,entryScore} from '../score.js';
test('Qwirkle base points and multiple six-point bonuses',()=>{let s=createSession('qwirkle',['A','B','C']);s=addEntry(s,{base:6,bonus:1});assert.deepEqual(totals(s),[12,0,0]);s=addEntry(s,{base:12,bonus:2});assert.deepEqual(totals(s),[12,24,0]);assert.equal(s.currentPlayer,2);assert.equal(entryScore('qwirkle',18,3),36);});
test('Scrabble bingo adds 50 once and turns rotate',()=>{let s=createSession('scrabble',['A','B']);s=addEntry(s,{base:24,bonus:1});assert.deepEqual(totals(s),[74,0]);s=addEntry(s,{base:17});assert.equal(s.currentPlayer,0);assert.deepEqual(totals(s),[74,17]);assert.throws(()=>entryScore('scrabble',10,2));});
test('edit recalculates totals, can correct ownership, and undo restores the last actor',()=>{let s=createSession('qwirkle',['A','B']);s=addEntry(s,{base:6,bonus:1,note:'Line'});const id=s.entries[0].id;s=addEntry(s,{base:10});s=editEntry(s,id,{base:8,bonus:0,player:1,note:'Correction'});assert.deepEqual(totals(s),[0,18]);assert.equal(s.entries.length,2);s=undo(s);assert.equal(s.currentPlayer,1);assert.deepEqual(totals(s),[0,8]);});
test('passes and swaps score zero, advance turn, and persist in serialized state',()=>{let s=createSession('scrabble',['A','B','C','D']);s=addEntry(s,{kind:'pass'});s=addEntry(s,{kind:'exchange'});assert.equal(s.currentPlayer,2);assert.deepEqual(totals(s),[0,0,0,0]);assert.equal(s.entries[1].kind,'exchange');assert.deepEqual(JSON.parse(JSON.stringify(s)),s);assert.throws(()=>addEntry(s,{kind:'pass',base:6}));});
test('Qwirkle final bonus is added once, can be omitted, and undo reopens',()=>{let s=createSession('qwirkle',['A','B']);s=addEntry(s,{base:12});s=finish(s,{finisher:0});assert.deepEqual(totals(s),[18,0]);assert.throws(()=>finish(s,{finisher:0}));assert.throws(()=>addEntry(s,{base:5}));s=undo(s);assert.equal(s.ending,null);assert.deepEqual(totals(s),[12,0]);assert.deepEqual(totals(finish(s)),[12,0]);});
test('Scrabble remaining tiles are deducted, with sum credited to player who went out',()=>{let s=createSession('scrabble',['A','B','C']);s=addEntry(s,{base:20});s=addEntry(s,{base:30});s=addEntry(s,{base:40});s=finish(s,{finisher:1,remainders:[7,0,12]});assert.deepEqual(totals(s),[13,49,28]);assert.deepEqual(winners(s),[1]);assert.deepEqual(totals(s,false),[20,30,40]);});
test('Scrabble blocked finish deducts racks without extra credit and permits negative totals',()=>{let s=createSession('scrabble',['A','B']);s=addEntry(s,{base:3});s=finish(s,{remainders:[10,4]});assert.deepEqual(totals(s),[-7,-4]);assert.deepEqual(winners(s),[1]);});
test('Scrabble final ties use pre-adjustment scores; identical scores remain tied',()=>{let s=createSession('scrabble',['A','B']);s=addEntry(s,{base:10});s=addEntry(s,{base:20});s=finish(s,{finisher:0,remainders:[0,5]});assert.deepEqual(totals(s),[15,15]);assert.deepEqual(winners(s),[1]);const tied=finish(createSession('scrabble',['A','B']),{remainders:[0,0]});assert.deepEqual(winners(tied),[0,1]);assert.deepEqual(winners(finish(createSession('qwirkle',['A','B']))),[0,1]);});
test('input validation and immutable transitions prevent corrupted or duplicated scores',()=>{const s=createSession('qwirkle',['A','B']),before=JSON.stringify(s);for(const bad of [-1,1.5,NaN,10000])assert.throws(()=>addEntry(s,{base:bad}));const next=addEntry(s,{base:6});assert.equal(JSON.stringify(s),before);assert.equal(next.entries.length,1);assert.throws(()=>createSession('other',['A','B']));assert.throws(()=>createSession('qwirkle',['A']));assert.throws(()=>editEntry(s,'missing',{base:0,bonus:0,note:'',player:0}));assert.throws(()=>finish(createSession('scrabble',['A','B']),{finisher:0,remainders:[2,3]}));});
test('supports large groups and wraps turns after the last player',()=>{
 for(const count of [5,8,12]){
  let s=createSession('qwirkle',Array.from({length:count},(_,i)=>`Player ${i+1}`));
  for(let i=0;i<count;i++)s=addEntry(s,{base:i+1});
  assert.equal(s.currentPlayer,0);assert.deepEqual(totals(s),Array.from({length:count},(_,i)=>i+1));
  s=undo(s);assert.equal(s.currentPlayer,count-1);assert.equal(totals(s).at(-1),0);
 }
});
test('Scrabble end adjustments and corrections cover every player in a larger group',()=>{
 let s=createSession('scrabble',Array.from({length:6},(_,i)=>`Player ${i+1}`));
 for(let i=0;i<6;i++)s=addEntry(s,{base:20});
 const id=s.entries[5].id;s=editEntry(s,id,{base:30,bonus:0,note:'Corrected',player:5});
 s=finish(s,{finisher:5,remainders:[1,2,3,4,5,0]});
 assert.deepEqual(totals(s),[19,18,17,16,15,45]);assert.deepEqual(winners(s),[5]);
 const restored=JSON.parse(JSON.stringify(s));assert.equal(restored.players.length,6);assert.deepEqual(totals(restored),[19,18,17,16,15,45]);
});
