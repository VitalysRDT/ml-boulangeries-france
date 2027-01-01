// Les temps sont ceux du film, en secondes. Chaque ligne est mesurée une fois
// après la mise en page, quelle que soit la taille choisie pour les caractères.
;(() => {
  'use strict'
  function lignes(mots) {
    const liste = []
    for (const m of mots) {
      const l = liste.at(-1)
      if (!l || m.y > l.y + 1) liste.push({...m, f:m.f ?? m.d + .38})
      else l.f = m.f ?? m.d + .38
    }
    return liste
  }

  // Au changement de ligne, le repère passe entre les deux lignes voisines.
  // Les deux arcs voisins ont la même pente au raccord. Un silence prolongé
  // ajoute un palier, au lieu d'emporter le texte jusqu'au passage suivant.
  function courbe(liste) {
    const points = []
    function ajouter(t,y) {
      const p = points.at(-1)
      if (p && p.t >= t) t = p.t + .001
      points.push({t,y,v:0})
    }
    for (let i=0; i<liste.length; i++) {
      const l=liste[i], preced=liste[i-1]
      if (!i) { ajouter(l.d,l.y); continue }
      const silence=Math.max(0,l.d-preced.f)
      if (silence>2.15) {
        ajouter(preced.f,preced.y)
        ajouter(l.d-1.1,preced.y)
      }
      const fin=i===liste.length-1
      if (fin && silence>=.8) ajouter(l.d,l.y)
      else {
        ajouter(l.d,(preced.y+l.y)/2)
        if (fin) ajouter(Math.max(l.d+.45,(l.d+l.f)/2),l.y)
      }
    }
    // Répartir le mouvement d'une ligne très brève entre ses voisines.
    // Les deux bornes sont des centres de ligne. Ne pas les utiliser pour
    // estimer l'intervalle normal entre deux changements de ligne.
    const temps=points.map(p=>p.t)
    for (let i=2; i<points.length-2; i++) {
      const p=points[i]
      if (points[i-1].y===p.y || points[i+1].y===p.y) continue
      p.t+=Math.max(-.32,Math.min(.32,(temps[i-1]+temps[i+1]-2*temps[i])/6))
    }
    // Éviter une accélération en fin de texte sur un écran étroit.
    const dernier=points.at(-1)
    if (points.length>1) dernier.t=Math.max(dernier.t,points.at(-2).t+.55)
    for (let i=1; i<points.length-1; i++) {
      const a=points[i-1], b=points[i], c=points[i+1]
      // Moyenne harmonique des vitesses, nulle au bord d’un palier.
      const v1=(b.y-a.y)/(b.t-a.t), v2=(c.y-b.y)/(c.t-b.t)
      if (v1>0 && v2>0) b.v=2*v1*v2/(v1+v2)
    }
    const lire=t=>{
      if (!points.length) return 0
      if (t<=points[0].t) return points[0].y
      if (t>=points.at(-1).t) return points.at(-1).y
      let i=0, j=points.length-1
      while (j-i>1) {
        const k=(i+j)>>1
        if (points[k].t<=t) i=k
        else j=k
      }
      const a=points[i], b=points[j], h=b.t-a.t, x=(t-a.t)/h
      return a.y+(b.y-a.y)*x*x*(3-2*x)+h*x*(1-x)*((1-x)*a.v-x*b.v)
    }
    if (points.length<2) return lire
    // Lissage symétrique des quelques lignes très courtes. La fenêtre se ferme
    // aux deux extrémités pour conserver la première et la dernière position.
    return t=>{
      const k=Math.min(.18,(t-points[0].t)/2,(points.at(-1).t-t)/2)
      if (k<=0) return lire(t)
      return (lire(t-2*k)+2*lire(t-k)+3*lire(t)+2*lire(t+k)+lire(t+2*k))/9
    }
  }

  const cache=new WeakMap()
  function hauteur(liste,t) {
    if (!cache.has(liste)) cache.set(liste,courbe(liste))
    return cache.get(liste)(t)
  }

  // Utiliser une translation fractionnaire, sans arrondi du scrollTop à chaque
  // image. La molette récupère le défilement natif exactement à la même place.
  function piste(cadre, contenu, repere) {
    const reduit=matchMedia('(prefers-reduced-motion: reduce)')
    let positions=[], trajet, maximum=0, y=null, precedent=null, depart=0, correction=0
    function liberer() {
      if (y===null) return
      contenu.style.removeProperty('transform')
      contenu.style.removeProperty('will-change')
      cadre.scrollTop=y
      y=precedent=null
    }
    function mesurer(mots) {
      liberer()
      if (!cadre.clientHeight || !mots.length) { trajet=null; return }
      const origine=cadre.scrollTop-repere()
      maximum=Math.max(0,cadre.scrollHeight-cadre.clientHeight)
      const mesures=mots.map(m=>{
        const r=m.node.getBoundingClientRect()
        return {d:m.t, f:m.fin, y:origine+r.top+r.height/2}
      })
      positions=mesures.map(m=>m.y)
      trajet=courbe(lignes(mesures))
    }
    function placer(t,index,saut=false) {
      if (!trajet || index<0 || index>=positions.length) return
      if (precedent===t && !saut && !reduit.matches) return
      const cible=trajet(t)
      let position
      if (saut || precedent===null || reduit.matches || t<precedent-.15 || t>precedent+.8) {
        position=positions[index]
        depart=t
        correction=position-cible
      } else {
        // Après une recherche, repartir de la ligne centrée, sans recul.
        const x=Math.min(1,Math.max(0,(t-depart)/1.6))
        position=Math.max(y,cible+correction*(1-x*x*(3-2*x)))
      }
      precedent=t
      position=Math.min(maximum,Math.max(0,position))
      if (position===y) return
      if (y===null) {
        cadre.scrollTop=0
        contenu.style.willChange='transform'
      }
      y=position
      contenu.style.transform='translate3d(0,'+(-y)+'px,0)'
    }
    return {mesurer,placer,liberer}
  }
  globalThis.Defilement={lignes,hauteur,piste}
})()
