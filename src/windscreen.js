// Center of the radar scope and clear openings of the storm shelter.
// All dimensions in metres in the same frame as the helm station.
export const position=[10.136,28.604,59.052]
export const attitude=[-.334,.48,0,'YXZ']
export const dial=.232
export const frame=[8.566,10.014,11.907,13.44,14.871,16.11]
export const sills=[28.088,29.934]
export const widths=frame.slice(1).map((x,i)=>[(frame[i]+x)*.5,x-frame[i]-.109])
export const hubY=29.832,bladeY=28.952
export const posts=[[10.804,-1],[11.194,1]]
