# Sharing images: one 1200x630 JPEG per page, service, bundle and project, named by content hash.
# Writes public/assets/og/<key>-<hash>.jpg and templates/og-images.json.
# Requires Pillow (pip install pillow). Sources come from scripts/og-sources.mjs.
import hashlib, io, json, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
PUBLIC = os.path.join(ROOT, 'public')
OUT = os.path.join(PUBLIC, 'assets', 'og')
W, H = 1200, 630
sources = json.load(open(os.path.join(ROOT, '.build', 'og-sources.json')))
os.makedirs(OUT, exist_ok=True)
manifest, keep = {}, set()
for entry in sources:
    if entry['src'].startswith('/assets/og/'):
        manifest[entry['key']] = entry['src']
        keep.add(os.path.basename(entry['src']))
        continue
    image = Image.open(os.path.join(PUBLIC, entry['src'].lstrip('/').split('?')[0])).convert('RGB')
    scale = max(W / image.width, H / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left, top = (image.width - W) // 2, (image.height - H) // 2
    image = image.crop((left, top, left + W, top + H))
    data = io.BytesIO(); image.save(data, 'JPEG', quality=82, optimize=True, progressive=True)
    digest = hashlib.sha256(data.getvalue()).hexdigest()[:10]
    name = entry['key'].replace(':', '-') + '-' + digest + '.jpg'
    path = os.path.join(OUT, name)
    if not os.path.exists(path):
        open(path, 'wb').write(data.getvalue())
    manifest[entry['key']] = '/assets/og/' + name
    keep.add(name)
for old in os.listdir(OUT):
    if old.endswith('.jpg') and old not in keep: os.remove(os.path.join(OUT, old))
json.dump(manifest, open(os.path.join(ROOT, 'templates', 'og-images.json'), 'w'), indent=1, sort_keys=True)
print(len(manifest), 'immagini di condivisione')
