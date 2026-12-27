export const $=(sel,parent=document)=>parent.querySelector(sel);
export const $$=(sel,parent=document)=>Array.from(parent.querySelectorAll(sel));
export const esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[v]);
export const fmt=(n,d=0)=>Number(n).toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d});
export const pct=(n,d=1)=>fmt(100*n,d)+' %';
export const pad=x=>String(x).padStart(2,'0');
export const clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
export const raccourci=x=>x.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[’'–-]/g,' ').trim();
const icons={
 sliders:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 prev:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',fleche:'m9 6 6 6-6 6',bas:'m6 9 6 6 6-6',play:'M6 4v16l14-8z',pause:'M8 5v14m8-14v14',close:'M5 5l14 14m0-14L5 19',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',gloss:'M5 4h15v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17q1-1 2-1h15M8 8h7M8 11h4',code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',films:'M3 5h18v14H3zM6 5v14M18 5v14m-8-10 5 3-5 3z',quiz:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 13l3 3 5-6',mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2.2 5.8 6 6',check:'m4 12 5 5L20 6',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',external:'M6 18 18 6M7 6h11v11',
 rotate:'M4 9a9 9 0 1 1 1 9M4 3v6h6M9 11l3-2 3 2v3l-3 2-3-2z',menu:'M3 6h18M3 12h18M3 18h18',
 save:'M6 3h12v18l-6-4-6 4z',time:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z',
 eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',sound:'M3 9h4l5-5v16l-5-5H3zM15 8q5 4 0 8M18 5q8 7 0 14',bulb:'M9 18h6M10 21h4M8 15c0-2-3-2-3-6a7 7 0 1 1 14 0c0 4-3 4-3 6z',
 home:'M2 10 12 2l10 8M5 8v13h14V8M10 21v-8h4v8',zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6M10 7v6',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1',shuffle:'M3 6h4l10 12h5m-4-4 4 4-4 4M3 18h4l3-4m4-4 3-4h5m-4-4 4 4-4 4',
 note:'M15 4H4v16h16V9M10 14l3-.5 8-8-2.5-2.5-8 8z'
};
export const ico=(k,n=19)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[k]||icons.next)+'"/></svg>';
export const brand='<svg viewBox="0 0 44 44" width="38" height="38" aria-hidden="true"><rect width="44" height="44" rx="13" fill="#125852"/><path d="M7 25C7 9 37 9 37 25v4q0 3-3 3H10q-3 0-3-3Z" fill="#ffc264"/><path d="m18 13-4 9m11-9-4 9m11-7-4 8M8 27h28" fill="none" stroke="#125852" stroke-width="2.4" stroke-linecap="round"/></svg>';
export const doc='https://github.com/VitalysRDT/ml-boulangeries-france';
export const canal='https://vitalysrdt.github.io/ml-boulangeries-france/';
export const colab='https://colab.research.google.com/github/VitalysRDT/ml-boulangeries-france/blob/main/';
export const openTab=' target="_blank" rel="noopener"';
export const notesFilms='Voix de synthèse française <a href="https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD" '+openTab+'>Piper SIWIS</a>, issue du <a href="https://datashare.is.ed.ac.uk/handle/10283/2353" '+openTab+'>corpus SIWIS</a> (CC BY 4.0). Scènes originales en Three.js. Les maquettes décrivent le raisonnement, leur architecture est illustrative.';
export function element(id,html){let el=document.getElementById(id);if(el)el.innerHTML=html}
export function lineLink(id,n=1,t=''){return '<a class="linelink" href="#code/'+id+'/'+n+'">'+ico('code',16)+' '+esc(t||id+' · L'+n)+'</a>'}
export const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
