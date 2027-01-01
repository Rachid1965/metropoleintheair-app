#!/bin/bash
# Etape 59 : tchat des applis (Dunkerque d'abord). Service mita-tchat sur 127.0.0.1:8092, servi par https://api.metropoleintheair.com/tchat.
# Aucune cle n'est installee ici : le tchat reste ferme (bulle invisible) tant que l'etape 59b n'a pas ete faite.
set -u
ok(){ echo "[OK] $*"; }; ko(){ echo "[!!] $*"; }
echo "=== Etape 59 : tchat des applis ($(date -Is)) ==="
D=/srv/mita/tchat
if ss -ltnH | awk '{print $4}' | grep -q ':8092$' && ! docker ps --format '{{.Names}}' </dev/null | grep -qx mita-tchat; then ko "Le port 8092 est deja pris : arret"; exit 1; fi
mkdir -p $D/data /srv/mita/bin
echo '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' | base64 -d | gunzip > $D/tchat.py
[ -f $D/reglages.json ] && cp $D/reglages.json $D/reglages.json.avant59
echo 'H4sICNuVN2sCA3JlZ2xhZ2VzLmpzb24AjZJNb9swDIbv/hWC0VOR2Eo299DLUGBA0XuBXgIYmkXHbGRJ00dgIMl/HxlnXjvssCMfku9LijoVovRG9c7qNkddPoqNbFYENfY9dtkkYPbAyDi7z5BDO6qJ4IOUTL0K7UCU67YLeXc5XGsYJJeUaT/gL3LuHZ0GA5HIqRCijDh6wzpCnErkYcrOqKxhPSg85HWzbsoV1ZF/m9wBLHc2JEXMB5xasCkAC8hqQ3SG0YWEM2zkZcVGnWOjieFfRtFZC+nm9Nlo81UumovRtvrjvhhtZCUvhWCv8ojmw4Y62wOEnxluQJSqS9hTlEKG1ZVYN/JA35fSGSvvP+EX+zrAE4bf6T1YrbhiSMnHx7qmhmqEFJx3BtCmARSGilavtUqqNniEepmneqfNb1KRbkJTUfz/akvPvyVh6sz8RUqFGoTKk9BwdBjiuXdhVNwqfHA9xIh8A3q1c+dsBDRizBY79MqcNVXpLKKy+/Nu9+NZfHvZ7d7u7242/L2up5JzzPeDI1gY6WCc2G4lJfg2xaX4Bax1T678AgAA' | base64 -d | gunzip > $D/reglages.json
python3 -m py_compile $D/tchat.py && ok "Programme du tchat copie ($(wc -l < $D/tchat.py) lignes)" || { ko "Programme illisible : arret"; exit 1; }
python3 -c "import json;json.load(open('$D/reglages.json'))" && ok "Reglages lus (plafond, limites, modeles)" || { ko "Reglages illisibles : arret"; exit 1; }
rm -rf $D/__pycache__
chown -R 1000:1000 $D; chmod 700 $D/data
cat > $D/docker-compose.yml <<'Y'
services:
  tchat:
    image: python:3.13-slim
    container_name: mita-tchat
    restart: unless-stopped
    network_mode: host
    user: "1000:1000"
    working_dir: /srv/mita/tchat
    command: ["python", "-u", "tchat.py"]
    environment:
      TZ: "Europe/Paris"
      BIND: "127.0.0.1"
      PORT: "8092"
    volumes:
      - /srv/mita/tchat:/srv/mita/tchat
Y
cd $D && docker compose up -d </dev/null >/dev/null 2>&1 && ok "Conteneur mita-tchat demarre" || { ko "Demarrage impossible"; docker compose logs --tail 20 </dev/null; exit 1; }
for i in $(seq 1 20); do sleep 1; curl -fsS -m 3 http://127.0.0.1:8092/tchat/sante >/dev/null 2>&1 && break; done
curl -fsS -m 5 http://127.0.0.1:8092/tchat/sante && echo || { ko "Le tchat ne repond pas"; docker logs --tail 20 mita-tchat; exit 1; }
# Script de rangement de la cle (utilise par 59b) : lit la cle sur l'entree, ne l'affiche jamais
cat > /srv/mita/bin/cle_tchat.sh <<'C'
#!/bin/bash
read -r K
K=$(printf '%s' "$K" | tr -d '\r\n ')
case "$K" in sk-ant-*) ;; *) echo "[!!] Ce n'est pas une cle Anthropic (elle doit commencer par sk-ant-) : rien n'a change"; exit 1;; esac
c=$(curl -s -o /dev/null -w '%{http_code}' -m 20 https://api.anthropic.com/v1/models -H "x-api-key: $K" -H "anthropic-version: 2023-06-01")
[ "$c" = 200 ] || { echo "[!!] Anthropic refuse cette cle (code $c) : rien n'a change"; exit 1; }
umask 077; printf '%s' "$K" > /srv/mita/tchat/data/anthropic.key; chown 1000:1000 /srv/mita/tchat/data/anthropic.key; chmod 600 /srv/mita/tchat/data/anthropic.key
echo "[OK] Cle acceptee par Anthropic et rangee sur le serveur (jamais affichee)"
sleep 1; echo "Etat du tchat : $(curl -s -m 5 http://127.0.0.1:8092/tchat/sante)"
C
chmod 700 /srv/mita/bin/cle_tchat.sh; ok "Script de la cle pret (etape 59b)"
# Caddy : /tchat sur api.metropoleintheair.com vers le tchat
F=/etc/caddy/Caddyfile
if grep -q '127.0.0.1:8092' $F; then ok "Caddy deja regle"
else
  cp $F $F.avant59
  python3 - "$F" <<'P'
import sys,re
f=sys.argv[1]; s=open(f).read().split('\n')
for i,l in enumerate(s):
    if 'api.metropoleintheair.com' in l and l.rstrip().endswith('{') and not l.startswith(('\t',' ')):
        s.insert(i+1,'\thandle /tchat* {\n\t\treverse_proxy 127.0.0.1:8092\n\t}')
        open(f,'w').write('\n'.join(s)); print('bloc api trouve'); break
else:
    print('bloc api introuvable'); sys.exit(1)
P
  if [ $? -eq 0 ] && caddy validate --config $F >/tmp/caddy59 2>&1 && systemctl reload caddy; then ok "Adresse https://api.metropoleintheair.com/tchat ouverte"
  else cp $F.avant59 $F; systemctl reload caddy; ko "Reglage Caddy refuse, remis comme avant"; tail -3 /tmp/caddy59; exit 1; fi
fi
sleep 3
echo "--- Essais"
echo "Sante publique : $(curl -s -m 10 https://api.metropoleintheair.com/tchat/sante)"
curl -s -m 10 https://api.metropoleintheair.com/tchat/defi | grep -q '"s"' && ok "Defi anti-robots servi" || ko "Defi anti-robots absent"
curl -fsS -m 15 http://127.0.0.1:8090/maville/annoeullin >/dev/null && ok "Ma ville repond toujours" || ko "Ma ville ne repond pas (a verifier)"
c=$(curl -s -o /dev/null -w '%{http_code}' -m 15 https://api.anthropic.com/v1/models); echo "Acces sortant vers Anthropic : code $c (401 attendu sans cle)"
echo "Agenda de Dunkerque lu par le serveur : $(curl -s -o /dev/null -w '%{http_code}' -m 15 https://app.metropoleintheair.com/data/live/dunkerque.json)"
docker ps --format '    {{.Names}} : {{.Status}}' </dev/null | grep -E 'tchat|mita-api'
echo "=== Fin de l'etape 59 ==="
