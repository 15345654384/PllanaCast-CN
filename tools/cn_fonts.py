"""python3 tools/cn_fonts.py NotoSansCJKsc-Regular.otf (Pillow)."""
import base64, hashlib, json, sys, zlib
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

fonts = Path('assets/fonts')
source = Path(sys.argv[1])
digest = hashlib.sha256(source.read_bytes()).hexdigest()
if digest != '2c76254f6fc379fddfce0a7e84fb5385bb135d3e399294f6eeb6680d0365b74b':
    raise SystemExit('Use notofonts/noto-cjk Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf')
atlas = fonts/'airplay.json'
data = json.loads(atlas.read_text())
manifest = fonts/'atlas-manifest.json'
meta = json.loads(manifest.read_text())
chars = sorted({c for f in Path('apps/pllana_airplay').glob('*') if f.suffix in ('.js','.json')
                for c in f.read_text() if ord(c)>127})
for s in data['sizes']:
    size = s['size']
    font = ImageFont.truetype(str(source), size)
    w, h = s['atlasW'], s['atlasH']
    old = Image.frombytes('L', (w,h), zlib.decompress(base64.b64decode(s['alpha'])))
    img = Image.new('L',(w,2048))
    img.paste(old)
    pen = ImageDraw.Draw(img)
    x, y, row = 1, h+1, 0
    for c in chars:
        if str(ord(c)) in s['glyphs']:
            continue
        l,t,r,b = font.getbbox(c, anchor='ls')
        if x+r-l+1>w:
            x,y,row = 1,y+row+2,0
        pen.text((x-l,y-t), c, font=font, fill=255, anchor='ls')
        s['glyphs'][str(ord(c))] = [x,y,r-l,b-t,l,t,round(font.getlength(c),2)]
        x += r-l+2
        row = max(row,b-t)
    if row:
        s['atlasH'] = y+row+1
        assert s['atlasH'] <= img.height
        raw = img.crop((0,0,w,s['atlasH'])).tobytes()
        s['alpha'] = base64.b64encode(zlib.compress(raw,9)).decode()
    print(size,s['atlasH'],len(s['glyphs']))
data.update(cacheKey='cn-1',source='Ubuntu + Noto Sans CJK SC')
atlas.write_text(json.dumps(data,separators=(',',':')))
meta.update(cache_key=data['cacheKey'],noto_sha256=digest,noto_license='OFL-1.1',
            atlas_sha256=hashlib.sha256(atlas.read_bytes()).hexdigest(),
            note='Ubuntu base atlas plus UI glyphs from Noto Sans CJK SC')
manifest.write_text(json.dumps(meta,indent=2)+'\n')
