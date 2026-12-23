export function sampleGround(heights,x,z){
 // Inverse of build/foreshore.py. Surface height includes tidal adjustment.
 const a=(x+6208)/16,b=(z+17856)/16
 if(a<0||a>=900||b<0||b>=1404)return -4
 const i=Math.floor(a),j=Math.floor(b),k=i+j*901,fx=a-i,fz=b-j
 const value=q=>heights[q]*heights[q]/144-4
 return (1-fz)*((1-fx)*value(k)+fx*value(k+1))+fz*((1-fx)*value(k+901)+fx*value(k+902))
}
