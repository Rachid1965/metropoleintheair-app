import json, urllib.request, urllib.parse
u='https://nominatim.openstreetmap.org/search?format=json&limit=3&q='+urllib.parse.quote('Sint-Michielskaai, Antwerpen')
print(json.dumps(json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'}),timeout=60)),ensure_ascii=False)[:1500])
