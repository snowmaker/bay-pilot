import {courseRating} from './navigation.js'
// Limits are play seconds and changes of control direction. Sustained helm
// and a continuous sweep through several engine orders each count once.
export const voyages=[
 {title:'The ladder',place:'Pilot station',time:'04:48',weather:'Pacific swell',job:'Board Pacific Lark at the crest of the swell.'},
 {title:'The Gate at dawn',place:'Golden Gate',time:'06:12',weather:'Gentle flood',job:'Bring Pacific Lark through the Golden Gate, then turn to starboard for the City Front anchorage.',limits:[[323,14],[444,25]]},
 {title:'Threading the fog',place:'Bay Bridge',time:'22:40',weather:'Fog on the ebb',job:'Take Pacific Lark outbound under the East Span, then round Treasure Island to port for the Golden Gate.',limits:[[304,16],[420,28]]},
 {title:'Hold her here',place:'Fleet Week',time:'14:05',weather:'Strong ebb',job:'Hold between the yellow marks for 39 seconds at 0.6 knots or less over ground, then turn to port below Alcatraz.',limits:[[314,15],[436,27]]},
 {title:'The turning basin',place:'Oakland Inner Harbor',time:'18:35',weather:'Light air',job:'Stop in the turning circle, then use both tugs to turn end for end and come alongside the striped berth.',limits:[[295,16],[392,27]]},
 {title:'The cranes come by sea',place:'Bay Bridge',time:'06:02',weather:'Low slack water',job:'Take all four cranes under the West Span at low water (1:09–1:35), then turn to port for Oakland’s Outer Harbor.',limits:[[325,14],[435,25]]}
]
export function grade(s){
 const [[t3,c3],[t2,c2]]=voyages[s.level].limits
 const base=s.t<=t3&&s.corrections<=c3?3:s.t<=t2&&s.corrections<=c2?2:1
 return Math.max(1,Math.min(s.hinted?2:3,Math.min(courseRating(s),base)-s.scrapes))
}
export const passed=(s)=>s.status==='won'
