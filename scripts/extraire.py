"""Reconstitue les extraits agrégés du projet depuis les publications officielles.

Python 3.11, pandas 2.3.3, python-calamine 0.11.0. Facultatif pour les notebooks.
Les ZIP de l'Insee et la réponse géographique restent dans sources-brutes/.
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
LIENS = {
    "bpe.zip": "https://www.insee.fr/fr/statistiques/fichier/8217527/DS_BPE_XLSX_FR.zip",
    "equip.zip": "https://www.insee.fr/fr/statistiques/fichier/8217532/ds_bpe_evolution_com_2015_2025_geo_2026.zip",
    "aires.zip": "https://www.insee.fr/fr/statistiques/fichier/4803954/AAV2020_au_01-01-2026.zip",
    "comparateur_csv.zip": "https://www.insee.fr/fr/statistiques/fichier/2521169/comparateur_csv.zip",
    "centres.json": "https://geo.api.gouv.fr/communes?fields=nom,code,codeDepartement,codeRegion,centre,mairie,surface&format=json",
}
EMPREINTES = {
    "bpe.zip": "89dab364aec3b42570ed27c0eaf0f4ef74d51d03875191b7b3b077aceb46c351",
    "equip.zip": "c799186751876fa45b0df9082ac837934160580fe57be965fa5538fce716d1d2",
    "aires.zip": "d97eef10acc2f5d174999cf98673ac1a3c4d5237ca39930774085f0bd2b13493",
    "comparateur_csv.zip": "6d7fff2db2be0fe499ae18426c807e82ab458bf21941d627dd64e427816254b0",
    "centres.json": "efae3bb336771178e280e6ad85bb55200dae1051c76f067ea15ecd37972470fd",
}
INDICATEURS = {
    "POP": "population", "SUP": "km2", "POP_AGE_Y15T64": "pop_15_64",
    "DWELLINGS": "logements", "DWELLINGS_OCS_DW_MAIN": "principales",
    "DWELLINGS_OCS_DW_SEC_DW_OCC": "secondaires", "DWELLINGS_OCS_DW_VAC": "vacants",
    "DWELLINGS_OCS_DW_MAIN_TSH_100": "proprietaires", "DWELLINGS_POPSIZE": "pop_menages",
    "NBEMP_EMPFORM_2": "emplois_salaries", "MED_SL": "niveau_vie",
}


def sha(fichier):
    return hashlib.sha256(fichier.read_bytes()).hexdigest()


def telecharger(dossier):
    dossier.mkdir(parents=True, exist_ok=True)
    for nom, url in LIENS.items():
        p = dossier / nom
        if not p.is_file():
            with urlopen(url, timeout=120) as reponse:
                contenu = reponse.read()
            p.write_bytes(contenu)
        if sha(p) != EMPREINTES[nom]:
            raise RuntimeError(f"{nom} a changé. Vérifier la nouvelle publication avant de "
                               "recalculer les extraits. Les données figées restent dans data/.")


def excel_zip(chemin, nom):
    with ZipFile(chemin) as z:
        return pd.ExcelFile(io.BytesIO(z.read(nom)), engine="calamine")


def communes(dossier):
    classeur = excel_zip(dossier / "aires.zip", "AAV2020_au_01-01-2026.xlsx")
    base = classeur.parse("Composition_communale", header=5, dtype=str)
    taille = classeur.parse("AAV2020", header=5, dtype=str)[["AAV2020", "TAAV2017"]]
    champ = base.merge(taille, on="AAV2020", how="left", validate="m:1")
    champ = champ[["CODGEO", "LIBGEO", "DEP", "REG", "CATEAAV2020", "TAAV2017"]].copy()
    champ.columns = ["code", "nom", "dep", "region", "categorie", "taille_aire"]
    assert len(champ) == 34875 and champ.code.is_unique and not champ.isna().any().any()
    points = json.loads((dossier / "centres.json").read_text(encoding="utf-8"))
    coords = pd.DataFrame([
        (x["code"], *x["mairie"]["coordinates"]) for x in points
    ], columns=["code", "lon", "lat"])
    geo = champ[["code"]].merge(coords, how="left", on="code", validate="1:1")
    assert len(geo) == len(champ) and not geo.isna().any().any()
    return champ, geo


def recensement(dossier):
    morceaux = []
    with ZipFile(dossier / "comparateur_csv.zip") as z, z.open("comparateur.csv") as f:
        for t in pd.read_csv(f, sep=";", dtype=str, chunksize=120_000,
                             usecols=["GEO_REF", "GEO_OBJECT", "GEO", "TIME_PERIOD",
                                      "TAB_MEASURE", "OBS_VALUE", "CONF_STATUS"]):
            lignes = (t.GEO_REF.eq("2026") & t.GEO_OBJECT.eq("COM") &
                      t.TIME_PERIOD.eq("2023") & t.TAB_MEASURE.isin(INDICATEURS))
            bloc = t.loc[lignes]
            assert bloc.loc[bloc.CONF_STATUS.eq("C"), "OBS_VALUE"].isna().all()
            morceaux.append(bloc[["GEO", "TAB_MEASURE", "OBS_VALUE"]])
    # pivot refuse les clés dupliquées. Les données sous secret restent manquantes.
    rp = pd.concat(morceaux).pivot(index="GEO", columns="TAB_MEASURE", values="OBS_VALUE")
    rp = rp[list(INDICATEURS)].rename(columns=INDICATEURS)
    rp.columns.name = None
    return rp.rename_axis("code").reset_index()


def commerces(dossier, champ):
    b = excel_zip(dossier / "bpe.zip", "BPE_B_COMMERCE.xlsx")

    def lire(onglet, nom):
        # La deuxième ligne du fichier est un libellé et non une observation.
        x = b.parse(onglet, dtype=str).iloc[1:]
        tab = x.iloc[:, [0, x.columns.get_loc("B207")]].copy()
        tab.columns = [nom, "nb_b207"]
        tab["nb_b207"] = pd.to_numeric(tab.nb_b207, errors="raise").astype(int)
        assert tab[nom].is_unique and (tab.nb_b207 >= 0).all()
        return tab

    com, dep, nat = lire("COM", "code"), lire("DEP", "dep"), lire("FRANCE", "zone")
    assert set(com.code) <= set(champ.code)
    joint = champ[["code", "dep"]].merge(com, how="left", validate="1:1", on="code")
    controle = joint.groupby("dep").nb_b207.sum().astype(int).sort_index()
    assert controle.equals(dep.set_index("dep").nb_b207.sort_index())
    assert controle.sum() == nat.set_index("zone").at["F", "nb_b207"] == 50122
    assert controle[controle.index.str.len() == 2].sum() == nat.set_index("zone").at["FM", "nb_b207"] == 48344

    # Recoupement indépendant de la structure du fichier Commerce. La table en évolution
    # donne Paris, Lyon et Marseille par arrondissement municipal (« ARM »).
    ev = pd.read_csv(dossier / "equip.zip", sep=";", dtype={"GEO": str},
                     usecols=["TIME_PERIOD", "GEO", "GEO_OBJECT", "FACILITY_TYPE", "OBS_VALUE"])
    ev = ev.loc[(ev.TIME_PERIOD == 2025) & (ev.FACILITY_TYPE == "B207")].copy()
    assert ev.OBS_VALUE.isin([0, 1]).all()
    arr = ev.GEO_OBJECT.eq("ARM")
    correspondance = {"75": "75056", "69": "69123", "13": "13055"}
    assert set(ev.loc[arr, "GEO"].str[:2]) == set(correspondance)
    ev.loc[arr, "GEO"] = ev.loc[arr, "GEO"].str[:2].map(correspondance)
    assert set(ev.GEO_OBJECT) == {"COM", "ARM"}
    presents = set(ev.loc[ev.OBS_VALUE.eq(1), "GEO"])
    assert presents == set(com.loc[com.nb_b207.gt(0), "code"])
    return com, dep


def exporter(tab, chemin, cle):
    assert tab[cle].is_unique and tab[cle].notna().all()
    txt = tab.sort_values(cle).to_csv(index=False, lineterminator="\n")
    with chemin.open("wb") as sortie, gzip.GzipFile(
        fileobj=sortie, mode="wb", filename="", mtime=0
    ) as f:
        f.write(txt.encode("utf-8"))
    print(f"{chemin.name:28s} {len(tab):>6} lignes   {sha(chemin)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, default=ROOT / "sources-brutes")
    parser.add_argument("--sortie", type=Path, default=ROOT / "data")
    args = parser.parse_args()
    telecharger(args.sources)
    champ, geo = communes(args.sources)
    rp = recensement(args.sources)
    com, dep = commerces(args.sources, champ)
    assert set(champ.loc[champ.dep.str.len().eq(2), "code"]) <= set(rp.code)
    args.sortie.mkdir(exist_ok=True, parents=True)
    for table, nom, cle in [(champ, "communes", "code"), (geo, "mairies", "code"),
                            (rp, "indicateurs", "code"), (com, "commerces", "code"),
                            (dep, "departements", "dep")]:
        exporter(table, args.sortie / f"{nom}.csv.gz", cle)


if __name__ == "__main__":
    main()
