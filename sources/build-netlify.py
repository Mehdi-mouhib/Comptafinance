# Construit la page des exercices à partir des sources (polices locales, sans fonctions propres à Claude).
# Le résultat va dans netlify/lib/contenu.mjs : il est lu par le serveur, jamais publié en accès libre.
import json,re,sys,os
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
h=h.replace("Votre progression reste enregistrée dans ce navigateur uniquement.</p>","Votre progression reste enregistrée dans ce navigateur uniquement.</p>\n  <p><a href=\"/mentions-legales.html\">Mentions légales et confidentialité</a> · <a href=\"/cgv.html\">Conditions générales de vente</a></p>")
h=h.replace("Votre progression reste enregistrée dans ce navigateur uniquement.","Votre progression est enregistrée avec votre compte.")
assert "enregistrée avec votre compte" in h
# Repère remplacé par le serveur (pseudo et progression), puis barre du compte dans l'en-tête
h=h.replace('<body>','<body>\n<!--COMPTE-->',1)
barre='''<div class="cpt"><span id="cpt-p"></span><a href="/compte.html">Mon compte</a><button type="button" id="cpt-x">Se déconnecter</button><span id="sauve" role="status"></span></div>'''
assert h.count('<div class="top">')==1
h=h.replace('<div class="top">',barre+'\n  <div class="top">')
h=h.replace('</head>','''<style>
/* Barre du compte */
.cpt{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:4px 18px;font-size:14px;color:#cfe7ef;margin-bottom:6px}
.cpt a,.cpt button{color:#fff;background:none;border:0;padding:0;min-height:44px;display:inline-flex;align-items:center;font:600 14px Inter,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.cpt a:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
#sauve{color:#ffb3cf}#sauve:empty{display:none}#sauve:not(:empty){flex-basis:100%;text-align:right}
footer a{color:#fff}
</style>
</head>''',1)
js=''.join(open(SRC+f).read() for f in 'lib.js g_dcg9.js g_dcg10.js g_dcg6.js g_dscg2.js g_dscg4.js g_agr.js g_meth.js g_fiche.js g_fiche2.js g_sym.js app.js g_tuteur.js'.split())
R=[("La rédaction par Claude n\\'est pas disponible ici : la version standard reste utilisable.","Cas présenté dans sa version standard, entièrement calculée."),
("st.textContent='Connexion à Claude…';","st.textContent='';"),
(" Cliquez sur « Rédiger avec Claude » pour obtenir des éléments de réponse.",""),
("Claude rédige la mise en situation et les questions de réflexion ; tout passage qui contiendrait un chiffre absent des données calculées est écarté.","Les questions de réflexion invitent à relier les résultats aux notions du programme."),
('<button class="btn" id="b-ai">','<button class="btn" id="b-ai" hidden>')]
for a,b in R:
    assert js.count(a)==1,a; js=js.replace(a,b)
js+='''
/* Barre du compte */
$('cpt-p').textContent=COMPTE.pseudo;
$('cpt-x').onclick=async()=>{try{await fetch('/api/deconnexion',{method:'POST'})}finally{location.href='/'}};
'''
page=h+'<script>{\n'+js+'\n}</script></body></html>\n'
assert page.count('<!--COMPTE-->')==1
open(N+'netlify/lib/contenu.mjs','w').write('// Fichier produit par sources/build-netlify.py : ne pas modifier à la main\nexport default '+json.dumps(page,ensure_ascii=False)+';\n')
print('ok')
