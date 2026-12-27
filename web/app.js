import {construire} from './structure.js';
import {accueil,initHome,lecon,initLesson} from './textes.js';
import {exercices,initEx,oral,initOral,lex,initLex,chercher} from './pratique.js';
construire({
 plein:true,
 pages:{parcours:accueil,cours:lecon,exercices,oral,lexique:lex},
 after:{parcours:initHome,cours:initLesson,exercices:initEx,oral:initOral,lexique:initLex},
 noms:{parcours:'Comprendre le projet',exercices:'Exercices corrigés',oral:'Soutenance',lexique:'Lexique'},
 recherche:chercher
})
