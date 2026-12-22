from pathlib import Path
import subprocess
root=Path(__file__).resolve().parents[1]
d=root/'compare'
d.mkdir(exist_ok=True)
pages={'home':'Accueil','a-propos':'À propos','sources':'Données ouvertes','projet':'Comment ça marche ?','comptes':'Pour qui ?','engagements':'Nos engagements','droits':'Droits et démarches','emploi':'Offres d’emploi','connexion':'Connexion','inscription':'Inscription','amenagement':'Aménagement','decideur':'Carte 3D'}
s="""<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Qadirin · Revue visuelle</title>
<style>body{font:17px/1.55 system-ui,sans-serif;background:#faf9f5;color:#103d35;margin:0 auto;padding:4vw;max-width:1250px}h1{font-size:clamp(2rem,6vw,4rem);letter-spacing:-.04em;margin:0}nav,footer{display:flex;gap:.6em 1.5em;flex-wrap:wrap}a{color:#075e54;text-underline-offset:.23em;font-weight:650}section{margin-block:4rem;border-top:1px solid #739789}section img{width:100%}footer a{padding-block:12px}strong{background:#ffda66;padding:4px 9px}a:focus-visible{outline:3px solid}</style>
<h1>Qadirin · <span lang="ar">قادرين</span></h1><p>Comparaison des premières vues en français, à gauche avant et à droite après. Les liens ouvrent les pages entières en 1 440 ou 390 pixels. Les scènes 3D servent de témoins.</p>
<nav>"""
s+=''.join(f'<a href="#{r}">{label}</a>' for r,label in pages.items())+'</nav>'
for r,label in pages.items():
 subprocess.run(['magick',str(root/'before'/('b-'+r+'.jpg')),'(',str(root/('fr-1440-'+r+'.jpg')),'-crop','1440x950+0+0','+repage',')','+append','-resize','2200x','-quality','86',str(d/(r+'.jpg'))],check=True)
 s+=f'<section id="{r}"><h2>{label}</h2><a href="compare/{r}.jpg"><img loading="lazy" alt="{label}, avant et après" src="compare/{r}.jpg"></a><footer>'
 for lang,w,label2 in [('fr',1440,'Bureau'),('fr',390,'Mobile'),('ar',1440,'الحاسوب'),('ar',390,'الهاتف')]:
  f=f'{lang}-{w}-{r}.jpg'
  assert (root/f).stat().st_size>1000
  s+=f'<a lang="{lang}" href="{f}">{label2} · {lang.upper()}</a>'
 s+='</footer></section>'
(root/'index.html').write_text(s+'</html>')
