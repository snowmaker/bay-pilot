import {pilotChart} from './pilot-chart.js'
const titles=['','Golden Gate','East Bay crossing','Fleet Week','Oakland Inner Harbor','West Span to Oakland']
export function printTrack(canvas,s,mode='result'){
 return pilotChart(canvas,s,mode)
}
export function downloadChart(s){
 const a=document.createElement('a')
 a.href=document.getElementById('postprint').toDataURL('image/png')
 a.download='Pacific-Lark-0'+s.level+'-'+titles[s.level].replace(/ /g,'-')+'.png'
 a.click()
}
