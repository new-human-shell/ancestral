'use strict';
const assert=require('node:assert/strict');
global.window={};
require('../app/src/main/assets/abc-sudoku-engine.js');
const {generate,conflicts,pickHint}=window.CatSudokuCore;
function rng(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// Count solutions independently by checking every square's row, column and box.
function count(board){
  let best=-1,min=10,which=0;
  for(let i=0;i<81;i++)if(!board[i]){
    const row=Math.floor(i/9)*9,col=i%9,box=Math.floor(i/27)*27+Math.floor(col/3)*3;
    let avail=1022;
    for(let j=0;j<9;j++){
      avail&=~((1<<board[row+j])|(1<<board[col+9*j])|(1<<board[box+(j%3)+9*Math.floor(j/3)]));
    }
    let n=0;
    for(let t=avail;t;t=t&(t-1))n++;
    if(n<min){min=n;which=avail;best=i;if(!min)return 0;}
  }
  if(best<0)return 1;
  let paths=0;
  for(let v=1;v<=9;v++)if(which&(1<<v)){
    board[best]=v;
    paths+=count(board);
    board[best]=0;
    if(paths>1)return paths;
  }
  return paths;
}

const dup=Array(81).fill(0);
dup[1]=dup[2]=dup[5]=dup[14]=dup[21]=2;
dup[80]=3;
assert.deepEqual(conflicts(dup),new Set([1,2,5,14,21]));
for(const level of ['easy','medium','hard']){
  const answers=new Set();
  for(let trial=1;trial<=250;trial++){
    const {solution,given}=generate(level,rng(trial));
    assert.equal(given.length,81);
    assert.equal(solution.length,81);
    assert(solution.every((v,i)=>Number.isInteger(v)&&v>=1&&v<=9&&(!given[i]||given[i]===v)));
    assert.equal(conflicts(solution).size,0);
    assert.equal(conflicts(given).size,0);
    assert.equal(count([...given]),1);
    assert.equal(pickHint(solution,solution),-1);
    const board=given.slice(),blank=board.indexOf(0);
    assert(blank>=0);
    board[blank]=solution[blank]%9+1;
    assert.equal(pickHint(board,solution),blank);
    board[blank]=0;
    while(board.includes(0)){
      const i=pickHint(board,solution);
      assert.equal(board[i],0);
      if(level==='easy'){
        let ok=0;
        for(let test=1;test<=9;test++){
          board[i]=test;
          if(!conflicts(board).size)ok++;
        }
        assert.equal(ok,1);
      }
      board[i]=solution[i];
    }
    assert.deepEqual(board,solution);
    answers.add(solution.join(''));
  }
  assert.equal(answers.size,250);
  console.log(level,answers.size,'distinct puzzles with unique solutions and working hints');
}
