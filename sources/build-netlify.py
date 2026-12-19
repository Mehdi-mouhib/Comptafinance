# Construit la version Netlify à partir des sources (polices locales, sans fonctions propres à Claude)
import re,sys,os
SRC=os.path.dirname(os.path.abspath(__file__))+'/'
N=sys.argv[1].rstrip('/')+'/'
h=open(SRC+'head.html').read()
h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h)
ff='''<!-- Polices hébergées sur le site (pas d'appel à Google : conforme RGPD) -->
<link rel="preload" href="fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:Inter;font-style:normal;font-weight:400 700;font-display:swap;src:url(fonts/inter.woff2) format("woff2")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:500 700;font-display:swap;src:url(fonts/space-grotesk.woff2) format("woff2")}
</style>
'''
h=h.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n','').replace('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">\n',ff)
assert 'googleapis' not in h
h=h.replace("Votre progression reste enregistrée dans ce navigateur uniquement.</p>","Votre progression reste enregistrée dans ce navigateur uniquement.</p>\n  <p><a href=\"mentions-legales.html\">Mentions légales et confidentialité</a></p>")
js=''.join(open(SRC+f).read() for f in 'lib.js g_dcg9.js g_dcg10.js g_dcg6.js g_dscg2.js g_dscg4.js g_agr.js g_meth.js g_fiche.js g_fiche2.js g_sym.js app.js g_tuteur.js'.split())
R=[("La rédaction par Claude n\\'est pas disponible ici : la version standard reste utilisable.","Cas présenté dans sa version standard, entièrement calculée."),
("st.textContent='Connexion à Claude…';","st.textContent='';"),
(" Cliquez sur « Rédiger avec Claude » pour obtenir des éléments de réponse.",""),
("Claude rédige la mise en situation et les questions de réflexion ; tout passage qui contiendrait un chiffre absent des données calculées est écarté.","Les questions de réflexion invitent à relier les résultats aux notions du programme."),
('<button class="btn" id="b-ai">','<button class="btn" id="b-ai" hidden>')]
for a,b in R:
    assert js.count(a)==1,a; js=js.replace(a,b)
open(N+'index.html','w').write(h+'<script>{\n'+js+'\n}</script></body></html>\n')
print('ok')
