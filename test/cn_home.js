'use strict';
// Run against the JavaScript directory extracted from a Store artifact.
const assert = require('assert');
const root = require('path').resolve(process.argv[2]);
const record = require(root + '/kit/record');
const view = require(root + '/view');
for (const h of [380, 520, 720]) {
    for (const state of [{phase:'stopped'}, {phase:'waiting', pin:'123456'}, {phase:'error', error:'runtime_missing'}]) {
        const c = new record.Recorder(1600, h);
        view.drawHome(c, state, '', null, null, () => {});
        assert(c.n > 0);
    }
}
assert(record.atlasList.length && record.atlasList.every(a => a.f.family === 'airplay'));
console.log('Packaged home, pairing and error screens use CN atlases');
