import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isValidRecord,saleTotal,purchaseFees,amount,sum,day} from '../src/data.js';

const vente={id:'a',type:'sale',date:'2026-12-01',items:[{category:'Culottes',quantity:2,price:500}]};
const achat={id:'b',type:'purchase',date:'2026-12-01',cash:35000,items:[{category:'T-shirts',quantity:1,price:5000}],fees:[{name:'Transport',amount:2000}]};
const depense={id:'c',type:'expense',date:'2026-12-01',amount:1500};

test('enregistrements valides acceptés',()=>{
  assert.equal(isValidRecord(vente),true);
  assert.equal(isValidRecord(achat),true);
  assert.equal(isValidRecord(depense),true);
  assert.equal(isValidRecord({...achat,fees:undefined}),true);
});

test('enregistrements invalides rejetés',()=>{
  assert.equal(isValidRecord(null),false);
  assert.equal(isValidRecord({...vente,id:''}),false);
  assert.equal(isValidRecord({...vente,type:'autre'}),false);
  assert.equal(isValidRecord({...vente,date:'01/12/2026'}),false);
  assert.equal(isValidRecord({...vente,items:[]}),false);
  assert.equal(isValidRecord({...vente,items:'abc'}),false);
  assert.equal(isValidRecord({...vente,items:[{category:'',quantity:1,price:100}]}),false);
  assert.equal(isValidRecord({...vente,items:[{category:'Culottes',quantity:0,price:100}]}),false);
  assert.equal(isValidRecord({...vente,items:[{category:'Culottes',quantity:1,price:-5}]}),false);
  assert.equal(isValidRecord({...vente,items:[{category:'Culottes',quantity:1.5,price:100}]}),false);
  assert.equal(isValidRecord({...achat,cash:undefined}),false);
  assert.equal(isValidRecord({...achat,cash:-1}),false);
  assert.equal(isValidRecord({...achat,fees:'x'}),false);
  assert.equal(isValidRecord({...achat,fees:[{name:'Transport',amount:-1}]}),false);
  assert.equal(isValidRecord({...depense,amount:'abc'}),false);
  assert.equal(isValidRecord({...depense,amount:-100}),false);
});

test('calculs défensifs face aux données corrompues',()=>{
  assert.equal(saleTotal({items:'abc'}),0);
  assert.equal(saleTotal({items:[{quantity:1,price:'abc'}]}),0);
  assert.equal(purchaseFees({fees:'x'}),0);
  assert.equal(amount({type:'expense',amount:'abc'}),0);
  assert.equal(amount({type:'expense',amount:1500}),1500);
  assert.equal(sum([100,'abc',NaN,undefined,50]),150);
});

test('day() renvoie une date ISO en fuseau Africa/Lome',()=>{
  assert.match(day(),/^\d{4}-\d{2}-\d{2}$/);
});
