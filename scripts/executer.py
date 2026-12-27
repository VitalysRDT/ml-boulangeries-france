"""Rejouer les deux carnets dans sorties/ sans écraser les originaux."""
from pathlib import Path
import sys

import nbformat
from nbclient import NotebookClient

from verifier import RACINE, verifier_tables


def executer(nom, sortie):
    carnet = nbformat.read(RACINE / nom, as_version=4)
    for c in carnet.cells:
        if c.cell_type == "code":
            c.outputs = []
            c.execution_count = None
    client = NotebookClient(carnet, kernel_name="python3", timeout=3600, record_timing=False,
                            resources={"metadata": {"path": str(RACINE)}})
    client.execute()
    nbformat.validate(carnet)
    nbformat.write(carnet, sortie / nom)
    print(f"{nom} terminé", flush=True)


if __name__ == "__main__":
    print(f"Exécution avec {sys.executable}", flush=True)
    dossier = RACINE / "sorties"
    dossier.mkdir(exist_ok=True)
    for nom in ("02_Essais.ipynb", "01_Boulangeries.ipynb"):
        executer(nom, dossier)
    verifier_tables(dossier)
