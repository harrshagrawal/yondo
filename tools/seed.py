"""One-off launch seed: price list + metadata -> JSON payload."""
import sys, re, json, datetime, openpyxl, collections
sys.path.insert(0, '.')
from meta_old import M
from content import C, CATS
norm = lambda s: re.sub(r'\s+', ' ', str(s or '')).strip()
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', norm(s).lower().replace('&', 'and').replace(':', '')).strip('-')[:80]
def d(s):
    m, dd, y = [int(x) for x in str(s).split('/')]; return datetime.date(y, m, dd)
num = lambda x: (round(float(x), 2) or None) if x not in (None, '') else None
FEE, FLOOR = 0.10, 5.0
M["Dubai Miracle Garden and Global Village"] = dict(name="Miracle Garden + Global Village combo", cat="city", emirate="Dubai", blurb="One combo ticket for Dubai Miracle Garden and Global Village.", img="global-village", featured=False, hidden=False)
photos = {}
for m in re.finditer(r"^\s*'?([\w-]+)'?: \['([^']+)', '([^']+)', '((?:[^'\\]|\\.)*)'\]", open('/home/claude/old/Yondo-Experiences/src/lib/photos.js').read(), re.M):
    photos[m.group(1)] = (m.group(2), m.group(3), m.group(4).replace("\\'", "'"))
catslug = {c[1]: c[0] for c in CATS}
rows = [r for r in list(openpyxl.load_workbook(sys.argv[1], data_only=True).active.iter_rows(values_only=True))[1:] if r and r[0]]
exps = collections.OrderedDict(); hidden = 0
for r in rows:
    att, tix = norm(r[0]), norm(r[1]); meta = M[att]; c = C[att]
    e = exps.get(att)
    if not e:
        ph = photos[meta['img']]
        e = exps[att] = dict(slug=slug(meta['name']), source_name=att, cat=catslug[meta['cat']],
            name=dict(en=meta['name'], ar=c[0], ru=c[1]), blurb=dict(en=meta['blurb'], ar=c[2], ru=c[3]),
            description=dict(en=c[5]), highlights=dict(en=c[6]), emirate=meta['emirate'], area=c[4],
            image='https://images.unsplash.com/' + ph[0], image_credit=ph[1], image_alt=ph[2],
            featured=bool(meta['featured']), sort=0 if meta['featured'] else 10, options=collections.OrderedDict())
    o = e['options'].setdefault(tix, dict(source_name=tix, name=dict(en=tix.strip(' ,')), origins=[x.strip() for x in norm(r[2]).split(',') if x.strip()],
        is_addon=bool(re.search(r'add[- ]?on|upgrade', tix, re.I)), sort=len(e['options']), periods=[]))
    ra, rc, rt, ca, cc, ct = [num(x) for x in r[5:11]]
    net = ((ra or 0) + (rt or 0)) * (1 - FEE) - ((ca or 0) + (ct or 0))
    ok = net >= FLOOR; hidden += (not ok)
    o['periods'].append(dict(s=str(d(r[3])), e=str(d(r[4])), a=ra, c=rc, t=rt, active=ok, ca=ca, cc=cc, ct=ct))
out = dict(cats=[dict(slug=c[0], name=dict(en=c[2], ar=c[3], ru=c[4]), blurb=dict(en=c[5], ar=c[6], ru=c[7]),
                      image='https://images.unsplash.com/' + photos[c[8]][0], sort=i, on_request=c[9]) for i, c in enumerate(CATS)],
           exps=[dict(e, options=list(e['options'].values())) for e in exps.values()])
assert len({e['slug'] for e in out['exps']}) == len(out['exps'])
json.dump(dict(tok='k7Qm2xVb9LrT4wZp8NsY', p=out), open('/tmp/seed.json', 'w'), ensure_ascii=False)
print(len(out['exps']), 'experiences', sum(len(e['options']) for e in out['exps']), 'options', len(rows), 'periods', hidden, 'hidden below floor')
