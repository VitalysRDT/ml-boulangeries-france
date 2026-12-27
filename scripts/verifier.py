"""Vérifie les deux notebooks et recalcule leurs tableaux depuis les prédictions.

python scripts/verifier.py                 # résultats partagés
python scripts/verifier.py --dossier sorties  # après exécution des deux carnets
"""
from pathlib import Path
import argparse
import re

import nbformat
import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score

RACINE = Path(__file__).resolve().parents[1]
MESURES = ["F1", "Précision", "Rappel", "Exactitude", "AUC ROC"]


def lire(nom, dossier):
    return pd.read_csv(dossier / nom, dtype={"code": str, "dep": str, "region": str})


def verifier_notebooks():
    for nom in ("01_Boulangeries.ipynb", "02_Essais.ipynb"):
        fichier = RACINE / nom
        contenu = fichier.read_text(encoding="utf-8")
        assert not re.search(r"/Users/|/Volumes/|Traceback \(most recent|À compléter", contenu)
        carnet = nbformat.read(fichier, as_version=4)
        nbformat.validate(carnet)
        cellules = [c for c in carnet.cells if c.cell_type == "code"]
        sorties = [s for c in cellules for s in c.outputs]
        assert [c.execution_count for c in cellules] == list(range(1, len(cellules) + 1))
        assert not any(s.output_type == "error" or s.get("name") == "stderr" for s in sorties)
        figures = sum("image/png" in s.get("data", {}) for s in sorties)
        assert figures >= (10 if nom.startswith("01") else 1)
        print(f"{nom} • {len(cellules)} cellules de code exécutées • {figures} figure{'s' if figures > 1 else ''}")


def verifier_scores(table, reference, modeles):
    """Calcul direct de quatre mesures, puis de l'aire ROC, sans réentraîner."""
    vrai = table.presence.to_numpy() == 1
    assert reference.index.is_unique and set(modeles) == set(reference.index)
    for nom in modeles:
        p = table[nom].to_numpy(dtype=float)
        assert np.isfinite(p).all() and (0 <= p).all() and (p <= 1).all()
        predit = p >= .5
        vp = np.sum(vrai & predit)
        fp = np.sum(~vrai & predit)
        fn = np.sum(vrai & ~predit)
        vn = np.sum(~vrai & ~predit)
        estime = [2 * vp / (2 * vp + fp + fn), vp / (vp + fp) if vp + fp else 0,
                  vp / (vp + fn), (vp + vn) / len(vrai), roc_auc_score(vrai, p)]
        np.testing.assert_allclose(estime, reference.loc[nom, MESURES].to_numpy(float),
                                   rtol=0, atol=1e-8, err_msg=nom)


def verifier_tables(dossier):
    val = lire("predictions_validation.csv.gz", dossier).set_index("code")
    test = lire("predictions_test.csv.gz", dossier).set_index("code")
    ref = lire("validation.csv", dossier)
    ess = lire("essais.csv", dossier)
    resultats = lire("test.csv", dossier).set_index("Modèle")
    modeles = list(resultats.index)
    assert len(modeles) == 10 and len(ref) == 50 and len(ess) == 45
    assert len(val) == 27912 and len(test) == 6828
    assert val.index.is_unique and test.index.is_unique
    assert val.index.intersection(test.index).empty
    assert set(val.pli) == {1, 2, 3, 4, 5}
    assert set(val) == set(modeles) | {"presence", "pli"}
    assert set(test) == set(modeles) | {"presence"}

    data = RACINE / "data"
    champ = lire("communes.csv.gz", data).set_index("code")
    population = lire("indicateurs.csv.gz", data).set_index("code").population
    commerce = lire("commerces.csv.gz", data).set_index("code").nb_b207
    champ = champ[champ.dep.str.len().eq(2)].join(population).query("population > 0")
    etiquette = commerce.reindex(champ.index, fill_value=0).gt(0).astype(int)
    ouest = champ.region.isin(["24", "28", "52", "53"])
    for df, attendus in [(val, champ.index[~ouest]), (test, champ.index[ouest])]:
        assert set(df.index) == set(attendus)
        np.testing.assert_array_equal(df.presence, etiquette.loc[df.index])
    for num, table in val.groupby("pli"):
        verifier_scores(table, ref[ref.Pli == num].set_index("Modèle"), modeles)
    verifier_scores(test, resultats, modeles)

    validation = ref.groupby("Modèle").F1.mean().reindex(modeles)
    np.testing.assert_allclose(validation, resultats["F1 validation"], rtol=0, atol=1e-8)
    np.testing.assert_allclose(100 * (resultats.F1 - validation), resultats["Δ F1 (points)"],
                               rtol=0, atol=2e-7)
    assert validation.idxmax() == resultats.index[0]
    for base, variante in [("Logistique", "Douze variables"), ("Logit équilibré", "Suréchantillonnage")]:
        a = ref[ref["Modèle"] == base].sort_values("Pli")[MESURES]
        b = ess[ess.Essai == variante].sort_values("Pli")[MESURES]
        np.testing.assert_allclose(a, b, rtol=0, atol=1e-8)
    print(f"{len(champ)} communes réconciliées • 300 mesures vérifiées • 5 plis communs, 2 variantes reproduites")
    print("Sélection par validation :", validation.idxmax())


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--dossier", type=Path, default=RACINE / "resultats")
    options = cli.parse_args()
    verifier_notebooks()
    verifier_tables(options.dossier)
