import assert from 'node:assert/strict'
import test from 'node:test'
import {readBook,entry,saveBook} from '../src/ledger.js'

test('partial or corrupt local scores never break the logbook',()=>{
 let saved='no'
 globalThis.localStorage={getItem(){return saved},setItem(k,v){saved=v}}
 assert.equal(readBook().unlocked,1)
 saved=JSON.stringify({unlocked:4,stars:[0,3,-2,19],best:[0,78.5,'n/a',-1],graphics:'unknown',volume:false})
 const restored=readBook()
 assert.deepEqual(restored.stars,[0,3,0,0,0,0])
 assert.deepEqual(restored.best,[0,78.5,0,0,0,0])
 assert.equal(restored.unlocked,4)
 assert.equal(restored.volume,false)
 assert.equal(restored.graphics,'auto')
 entry(restored,{level:2,status:'won',t:101,stars:2})
 entry(restored,{level:2,status:'won',t:108,stars:1})
 assert.equal(readBook().stars[2],2)
 assert.equal(readBook().best[2],101)
 saved=JSON.stringify({unlocked:2.35,stars:[],best:[]})
 assert.equal(readBook().unlocked,1)
})
test('blocked storage still unlocks the next voyage in this session',()=>{
 globalThis.localStorage={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}}
 const book=readBook()
 entry(book,{level:1,status:'won',t:81,stars:3})
 assert.equal(book.unlocked,2);assert.equal(book.stars[1],3)
 assert.doesNotThrow(()=>saveBook(book))
})
