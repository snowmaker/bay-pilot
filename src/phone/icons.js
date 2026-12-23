// Small line drawings stay sharp on a high-density screen even while
// the sea and sky run at a lower resolution.
const paths={
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1Z"/><circle cx="12" cy="13" r="4"/>',
 on:'<path d="M11 4 6 9H2v6h4l5 5zM15 8a5.5 5.5 0 010 8M18 4a10.5 10.5 0 010 16"/>',
 off:'<path d="M11 4 6 9H2v6h4l5 5zM16 9l6 6m-6 0 6-6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 exit:'<path d="M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6"/>',
 log:'<path d="M6 3h14v18H6c-1 0-2-1-2-2V5c0-1 1-2 2-2zm2 0v18m3-12h6m-6 4h4"/>',
 next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 back:'<path d="M20 12H4m7 7-7-7 7-7"/>',
 retry:'<path d="M3 4v6h6M3 10a9 9 0 11.5 6"/>',
 check:'<path stroke-width="3" d="m4 12 5 5 11-11"/>',
 helm:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.3"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 12 12)" d="M12 1v8"/>').join(''),
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 anchor:'<circle cx="12" cy="5" r="3"/><path d="M12 8v13M9 11h6M3 15l1-2 3 1m-3 0c2 9 14 9 16 0m-3 0 3-1 1 2"/>',
 play:'<path d="M6 4 20 12 6 20z" fill="currentColor"/>'
}
export const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>'
export const stars=(n,size=22)=>'<span class="stars" aria-label="'+n+' of 3 stars">'+[0,1,2].map(i=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" class="'+(i<n?'bright':'empty')+'"><path d="M12 1l3.08 6.97L23 9l-5.85 5.35L19 22l-7-4-7 4 1.85-7.65L1 9l7.92-1.03Z"/></svg>').join('')+'</span>'
