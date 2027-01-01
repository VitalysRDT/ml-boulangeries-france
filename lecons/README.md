# [Du café aux boulangeries](https://oral-ml.altorbe.com/cours/)

25 chapitres narrés. Les transcriptions, équations, tableaux, extraits et exercices sont sous le lecteur. Le mode Jury propose 60 questions et leurs corrections. Les schémas sont illustratifs. Les extraits A et B désignent le numéro de cellule de code, compté à partir de 1, puis la ligne dans cette cellule. Le chapitre 24 suit les deux carnets et le chapitre 25 simule des relances.

## Production

Depuis la branche cours, préparer le studio comme expliqué dans soutenance/relais/README.md. Utiliser Python 3.11 avec les dépendances de soutenance et NumPy, FFmpeg, uv et npm ci. Placer les deux notebooks publiés dans ../gh-pages (révision 6de08718b192f4d5d907af3b10ead23373352896). Conserver le cache audio externe pour retrouver les mêmes prises. Sans cache, audio.py fait des appels facturés à OpenRouter avec OPENROUTER_API_KEY. La durée peut alors varier.

```sh
python lecons/audio.py
python lecons/align.py
python lecons/build.py
node lecons/test.cjs
```

Le contrôle vocal utilise Parakeet v3 local via calcul sur Mac. Les temps de début de phrase sont estimés par correspondance avec les mots reconnus. Le lecteur suit la piste audio, y compris après déplacement ou changement de vitesse. Les animations progressent selon le temps relatif de chaque séquence.

Le test nécessite Chrome et WebKit Playwright. Pour la copie autonome, copier tout work/telephone/cours et ouvrir son index.html. Seuls les liens de pied de page demandent Internet. Déployer le répertoire parent complet avec la configuration du relais. Ne pas publier un répertoire privé de ses films ou du studio.
