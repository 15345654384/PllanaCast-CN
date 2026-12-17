"""Validate the packaged UI rather than just its input files."""
import json
import sys
import tarfile
import zlib
from base64 import b64decode
from pathlib import Path

source = Path('apps/pllana_airplay')
with tarfile.open(sys.argv[1]) as tg:
    def read(name):
        return tg.extractfile(name).read()

    spec = json.loads((source / 'app.json').read_text())
    labels = json.loads(read('rhmiData/variantGroups/Common/texts/zh_CN.json'))
    assert json.loads(read('package.json'))['version'] == spec['version']
    for key, label in spec['screens'][0]['buttons']:
        assert labels['SID_PLLANA_AIRPLAY_' + key] == label
    assert len(spec['screens'][0]['buttons']) == 5
    assert labels['SID_PLLANA_AIRPLAY_BTN_START'] == 'Verbinden'
    chars = set(''.join(labels.values()))
    for file in source.glob('*.js'):
        packed = read('javascript/' + ('app.js' if file.name == 'main.js' else file.name))
        assert packed == file.read_bytes(), file.name
    assert read('javascript/kit/fonts/airplay.json') == Path('assets/fonts/airplay.json').read_bytes()
    for family in ('airplay', 'label'):
        font = json.loads(read('javascript/kit/fonts/' + family + '.json'))
        assert font['family'] == family
        for size in font['sizes']:
            w,h = size['atlasW'], size['atlasH']
            raw = zlib.decompress(b64decode(size['alpha']))
            assert len(raw) == w*h
            for c in chars:
                if ord(c) < 128 or c.isspace():
                    continue
                x,y,a,b,*_ = size['glyphs'][str(ord(c))]
                assert x+a <= w and y+b <= h
                assert any(any(raw[i*w+x:i*w+x+a]) for i in range(y,y+b)), c
print('Packaged JS, original controls and both UI atlases passed')
