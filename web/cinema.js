import {player,activerFilm} from './films.js';
import {brand,ico,canal,doc,$,openTab} from './commun.js';
document.querySelector('#haut').innerHTML='<header><nav class="wrap"><a class="brand" href="#films/commune">'+brand+'<b>Boulangeries<small>Apprentissage automatique</small></b></a><a href="'+canal+'" class="btn muted push"'+openTab+'>'+ico('book')+' Le projet</a></nav></header>';
function montrer(){
 const [,id,t]=location.hash.slice(1).split('/');
 $('#cours').innerHTML=player(id||'commune',t,false);
 activerFilm(id||'commune',t);
 document.title=$('h1').innerText+' • Films de cours';
 window.scrollTo(0,0)
}
addEventListener('hashchange',montrer);
montrer();
