#!/bin/bash
# Etape 59e : Odyssee repond aussi sur l'appli MetropoleInTheAir-Lille (metropole). Ajoute seulement la ville "lille" aux reglages ; la cle et le programme ne sont pas touches.
echo "=== Etape 59e : Odyssee sur Lille ($(date -Is)) ==="
D=/srv/mita/tchat
cp $D/reglages.json $D/reglages.json.avant59e
python3 - "$D/reglages.json" <<'PY'
import json,sys
p=sys.argv[1];c=json.load(open(p,encoding='utf-8'))
c['villes']['lille']={"actif":True,"nom":"la métropole lilloise","app":"MetropoleInTheAir-Lille",
 "agenda":"https://app.metropoleintheair.com/data/live/mel.json",
 "selection":"https://app.metropoleintheair.com/data/selection/lille.json",
 "exclure":"aide aux devoirs|formation professionnelle|conseil municipal|don du sang|\\bG ?I\\W*$",
 "jours":30,"max_evenements":300,
 "ajouts":"https://app.metropoleintheair.com/data/ajouts/mel.json",
 "nuit":"https://app.metropoleintheair.com/data/guide/nuit-lille.js",
 "sortir":"https://app.metropoleintheair.com/data/sortir/lille.json"}
json.dump(c,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('villes :',', '.join(c['villes']))
PY
if ! python3 -c "import json;json.load(open('$D/reglages.json'))"; then cp $D/reglages.json.avant59e $D/reglages.json; echo "[!!] Reglages illisibles : remis comme avant"; exit 1; fi
chown 1000:1000 $D/reglages.json
docker restart mita-tchat >/dev/null
for i in $(seq 1 20); do sleep 1; curl -fsS -m 3 http://127.0.0.1:8092/tchat/sante >/dev/null 2>&1 && break; done
echo "Etat : $(curl -s -m 5 https://api.metropoleintheair.com/tchat/sante)"
echo "=== Fin de l'etape 59e ==="
