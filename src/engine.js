// The engine order changes at once. The figure on the plate comes from
// actual speed through the water, even when still coasting in reverse.
export const engineOrders=[
 'Full astern (reverse)','Half astern (reverse)','Slow astern (reverse)','Very slow astern (reverse)',
 'Stop','Very slow ahead','Slow ahead','Half ahead','Full ahead'
]
export function waterSpeed(knots){
 const tenths=Math.round(knots*10)
 return (tenths<0?'−':'')+(Math.abs(tenths)/10).toFixed(1)+' kn'
}
