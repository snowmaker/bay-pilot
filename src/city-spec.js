// Bay frame in metres. Downtown street alignments follow the 1968 SF North
// sheet. Heights are above the local pavement, not above the Bay datum.
export const pioneer=[2674,-6128],ferry=[3555,-7116]
export const crown=[3761,-6169],transamerica=[3498,-6287]
export const marketAngle=.65
export const marketZ=x=>-7013+(x-3627)*1.287
// East edge of the blocks, clear of the elevated roadway and wharf sheds.
export const embankment=[[1910,-5390],[2044,-6004],[2285,-6459],[2818,-6759],[3496,-7076],[4091,-7454],[4547,-7454],[5180,-7464]]
export function districtEdge(x){
 const i=embankment.findIndex(p=>p[0]>x)
 if(i<0)return embankment.at(-1)[1]
 if(i===0)return embankment[0][1]
 const [a,b]=embankment[i-1],[u,v]=embankment[i]
 return b+(x-a)/(u-a)*(v-b)
}
// Name, foundation centre, width, depth, height, style, facade, masonry.
// Prominent structures only. The rest of each block is procedural.
export const anchors=[
 ['California',...crown,83,56,237.44,'bank',8,0xae8279],
 ['Pyramid',...transamerica,53,53,137,'rising',9,0xf1ede3],
 ['Hartford',3695,-6041,39,76,142.04,'box',6,0xebe7d9],
 ['Montgomery',4113,-6295,56,47,172.20,'ribs',7,0x867e74],
 ['Russ',3955,-6285,66,62,132.59,'gothic',10,0xd4c4a6],
 ['Telephone',4479,-6440,57,49,132.59,'deco',11,0xe7dac3,marketAngle],
 ['Shell',3989,-6509,45,41,115,'deco',10,0xe1cfad],
 ['Mills',3933,-6370,59,54,92,'gothic',11,0xc0ad96],
 ['Crown Zellerbach',4005,-6610,74,36,94,'glass',4,0xa5a9a6],
 ['One California',3766,-6769,59,62,133,'ribs',5,0x867474],
 ['Pacific Mutual',3703,-6665,44,59,93,'box',6,0xd2c7ad],
 ['Merchants Exchange',3774,-6247,54,65,68,'masonry',2,0xcdb9a2],
 ['Standard Oil',3901,-6475,66,85,93,'deco',11,0xdac8b0],
 ['Morrison',3855,-6135,58,78,88,'masonry',10,0xc7baa0],
 ['Alcoa',3364,-6635,66,48,121,'braces',4,0xb3a596],
 ['International',3851,-6664,47,97,139,'box',6,0xe4e0d7],
 ['Pacific Union',3739,-5507,39,49,24,'gothic',2,0x987457],
 ['Mark Hopkins',3828,-5560,68,66,94,'hotel',10,0xe1cfab],
 ['Fairmont',3721,-5631,83,89,42,'hotel',2,0xf6e6c1],
 ['Fairmont Tower',3687,-5711,76,31,94,'ribs',5,0xe4ded1],
 ['Grace Cathedral',3742,-5319,48,101,52,'chapel',10,0xa59e8d],
 ['Rincon',3907,-7117,107,92,18,'masonry',14,0xcdbc9e,marketAngle],
 ['Fontana East',2238,-4463,29,98,62,'balconies',4,0xe9e6db],
 ['Fontana West',2238,-4323,29,98,62,'balconies',4,0xddd7c9],
 ['Royal Towers',2847,-5680,57,26,77,'balconies',4,0xeee6cd],
 ['Brocklebank',3737,-5754,74,37,59,'masonry',3,0xc9af8e],
 ['Union Square',4182,-5818,69,81,84,'hotel',2,0xd4bfa2],
 ['Sir Francis Drake',4056,-5755,65,69,91,'hotel',1,0xbba383],
 ['Palace',4276,-6499,91,107,45,'masonry',3,0xd4c5ac,marketAngle],
 ['Fox Plaza',5867,-5558,63,44,107,'box',5,0xb8aea3,marketAngle],
]
export const chinatownAngle=.023
