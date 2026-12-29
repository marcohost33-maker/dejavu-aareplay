"""Baut die Einzeldatei des Spiels aus diesem Ordner.

    python quelle/build.py              schreibt Spieldatei und SHA256SUMS.txt
    python quelle/build.py --pruefen    vergleicht bytegleich, schreibt nichts (1 = Abweichung)

Die Fassung steht nur im Titel von index.html; der Dateiname folgt daraus. Reihenfolge und
Zutaten stehen in bau.json. Gelesen und geschrieben wird auf jedem System UTF-8 mit LF.
"""
import base64
import hashlib
import html
import itertools
import json
import os
import pathlib
import re
import sys

QUELLE = pathlib.Path(__file__).resolve().parent
WURZEL = QUELLE.parent
SUMMEN = WURZEL / "SHA256SUMS.txt"


def text(name):
    return (QUELLE / name).read_bytes().decode("utf-8").replace("\r\n", "\n")


def b64(roh):
    return base64.b64encode(roh).decode("ascii")


def daten(name):
    return b64((QUELLE / name).read_bytes())


def quellhash(inhalt):
    return "'sha256-" + b64(hashlib.sha256(inhalt.encode("utf-8")).digest()) + "'"


def ersetze(ziel, marke, wert):
    if ziel.count(marke) != 1:
        raise SystemExit(f"Marke {marke} kommt {ziel.count(marke)}-mal vor, erwartet 1")
    return ziel.replace(marke, wert)


def lauflaengen(name):
    folge = [[len(list(g)), k] for k, g in itertools.groupby(json.loads(text(name)))]
    return json.dumps(folge, separators=(",", ":"))


def fassung(vorlage):
    treffer = re.search(r"<title>[^<]*\b(R\d+(?:\.\d+)*)\b[^<]*</title>", vorlage)
    if not treffer:
        raise SystemExit("Keine Fassung im Titel von index.html")
    return treffer[1]


def doppelte(module):
    """Alle Module teilen einen Bereich. Dort ersetzt eine zweite Funktion gleichen Namens die erste ohne Meldung."""
    orte = {}
    for m in module:
        for n in re.findall(r"^(?:async )?function\*? ?(\w+)", text(m + ".js"), re.M):
            orte.setdefault(n, []).append(m)
    return [f"{n} ({', '.join(o)})" for n, o in orte.items() if len(o) > 1]


def baue():
    plan = json.loads(text("bau.json"))
    if doppelt := doppelte(m for m in plan["module"] if m != "three.min"):
        raise SystemExit("Funktion doppelt vergeben: " + "; ".join(doppelt))
    offen = {p.stem for p in QUELLE.glob("*.js")} ^ set(plan["module"])
    offen |= {p.name for p in QUELLE.glob("*.css")} ^ set(plan["stile"])
    if offen:
        raise SystemExit("bau.json und Ordner passen nicht zusammen: " + ", ".join(sorted(offen)))
    js = "/*\n" + "".join(map(text, plan["lizenzen"])) + "\n*/\n"
    js += ";\n".join(text(m + ".js") for m in plan["module"])
    for marke, name in plan["bilder"].items():
        js = ersetze(js, marke, "data:image/webp;base64," + daten(name))
    for marke, name in plan["wege"].items():
        js = ersetze(js, marke, lauflaengen(name))
    if "</script" in js:
        raise SystemExit("Der Code enthaelt </script")
    vorlage = text("index.html")
    seite = ersetze(vorlage, "#STYLE#", "".join(map(text, plan["stile"])))
    lizenzen = "\n\n".join(text(n).strip() for n in plan["lizenzen"])
    seite = ersetze(seite, "#LIZENZEN#", html.escape(lizenzen, quote=False))
    seite = ersetze(seite, "#FONT#", daten(plan["schrift"]))
    stil = re.findall(r"<style>(.*?)</style>", seite, re.S)
    eigen = vorlage + "".join(text(m + ".js") for m in plan["module"] if m != "three.min")
    if len(stil) != 1 or re.search(r"<[^<>]*\sstyle=", eigen):
        raise SystemExit("Genau ein <style> und keine style-Attribute, sonst greift die Richtlinie nicht")
    seite = ersetze(seite, "#HASHSTIL#", quellhash(stil[0]))
    seite = ersetze(seite, "#HASH#", quellhash(js))
    seite = ersetze(seite, "#JS#", js)
    name = "DEJA_VU_Aareplay_" + fassung(vorlage).replace(".", "_") + ".html"
    return name, seite.encode("utf-8")


def schreibe(ziel, roh):
    neben = ziel.with_name(ziel.name + ".neu")
    neben.write_bytes(roh)
    os.replace(neben, ziel)


def summen():
    dateien = {p.relative_to(WURZEL).as_posix(): p for p in WURZEL.glob("DEJA_VU_*.html")}
    zeilen = (f"{hashlib.sha256(dateien[n].read_bytes()).hexdigest()}  {n}\n" for n in sorted(dateien))
    return "".join(zeilen).encode("utf-8")


def main(argumente):
    if argumente not in ([], ["--pruefen"]):
        raise SystemExit(__doc__)
    name, roh = baue()
    ziel = WURZEL / name
    summe = hashlib.sha256(roh).hexdigest()
    if argumente:
        if not ziel.is_file() or ziel.read_bytes() != roh:
            print(f"ABWEICHUNG {name} neu gebaut {summe}")
            return 1
        print(f"GLEICH {name} {summe}")
        return 0
    schreibe(ziel, roh)
    schreibe(SUMMEN, summen())
    print(f"GEBAUT {name} {len(roh)} Bytes {summe}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
