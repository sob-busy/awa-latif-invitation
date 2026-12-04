# -*- coding: utf-8 -*-
"""Génère la voix off française de la vidéo promo (une piste par scène)."""
import asyncio, json, os, subprocess, sys
import edge_tts

OUT = r"F:\seri\invite mar\promo\assets\audio"
os.makedirs(OUT, exist_ok=True)

VOICE = "fr-FR-HenriNeural"
RATE = "-3%"

SEGMENTS = [
    ("vo_01", "Votre mariage mérite mieux qu'une affiche envoyée sur WhatsApp."),
    ("vo_02", "Deux cents invités. Des dizaines d'appels. Des listes qui se perdent, "
              "et des proches qui oublient la date."),
    ("vo_03", "Imaginez une invitation digitale aussi élégante qu'une carte imprimée, "
              "accessible en un clic, depuis n'importe quel téléphone."),
    ("vo_04", "Un compte à rebours, le programme, le lieu, la galerie photo, et une confirmation "
              "envoyée sur WhatsApp. Vos invités répondent en trente secondes, "
              "et vous voyez la liste se remplir en direct."),
    ("vo_05", "Et pour ceux qui ne peuvent pas venir ? Un simple bouton leur permet d'offrir "
              "un cadeau par Mobile Money, en toute discrétion."),
    ("vo_06", "Abdoul et Fatima l'ont fait pour leur mariage. Résultat : plus de cent confirmations "
              "en trois jours, et zéro appel répété."),
    ("vo_07", "Chaque site est personnalisé à votre image : vos couleurs, votre pagne, vos photos. "
              "Vous pouvez même y ajouter un album de mariage privé."),
    ("vo_08", "Deux cents cartes imprimées : cent cinquante mille francs, sans les réimpressions. "
              "Un site complet : soixante-quinze mille francs, une seule fois. "
              "Vous économisez la moitié, et votre invitation reste en ligne pour toujours."),
    ("vo_09", "Une image soignée, zéro oubli, une organisation sereine. "
              "Mariage, baptême, événement professionnel : Sob Dev réalise le vôtre. "
              "Écrivez-moi sur WhatsApp. Le numéro est à l'écran."),
]

async def main():
    durations = {}
    for name, text in SEGMENTS:
        path = os.path.join(OUT, name + ".mp3")
        com = edge_tts.Communicate(text, VOICE, rate=RATE)
        await com.save(path)
        out = subprocess.run(
            ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", path],
            capture_output=True, text=True
        )
        d = float(out.stdout.strip())
        durations[name] = round(d, 3)
        print(f"{name}  {d:6.2f}s  {len(text)} car.")
    total = sum(durations.values())
    print("TOTAL VOIX:", round(total, 2), "s")
    with open(os.path.join(OUT, "durations.json"), "w", encoding="utf-8") as f:
        json.dump(durations, f, indent=2)

asyncio.run(main())
