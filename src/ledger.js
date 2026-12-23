import {voyages} from './voyages.js'
const key='bayPilot.logbook.1'
const blank=()=>({unlocked:1,stars:[0,0,0,0,0,0],best:[0,0,0,0,0,0],volume:true,engineLesson:false,graphics:'auto'})
export function readBook(){
 try{
  const doc=JSON.parse(localStorage.getItem(key))
  const book=blank()
  if(!doc||!Number.isInteger(doc.unlocked)||doc.unlocked<1||doc.unlocked>5)return book
  book.unlocked=doc.unlocked
  for(let i=1;i<=book.unlocked;i++){
   const stars=doc.stars?.[i],time=doc.best?.[i]
   if(Number.isInteger(stars)&&stars>=1&&stars<=3)book.stars[i]=stars
   if(book.stars[i]&&Number.isFinite(time)&&time>0)book.best[i]=time
  }
  book.engineLesson=doc.engineLesson===true
  if(typeof doc.volume==='boolean')book.volume=doc.volume
  if(['auto','high','low'].includes(doc.graphics))book.graphics=doc.graphics
  return book
 }catch{return blank()}
}
export function saveBook(book){
 try{localStorage.setItem(key,JSON.stringify(book))}catch{}
}
export function entry(book,s){
 if(!s.level||s.status!=='won'||s.level>book.unlocked)return
 book.stars[s.level]=Math.max(book.stars[s.level],s.stars)
 book.best[s.level]=Math.min(book.best[s.level]||Infinity,s.t)
 book.unlocked=Math.min(voyages.length-1,Math.max(book.unlocked,s.level+1))
 saveBook(book)
}
