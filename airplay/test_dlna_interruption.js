'use strict';
// Serve a seekable MP4, freeze HTTP delivery halfway through and make it
// available again only when the receiver actually reopens the movie.
const assert = require('assert'), http = require('http'), fs = require('fs');
const os = require('os'), path = require('path'), cp = require('child_process');
const { MediaPlayer } = require('../apps/pllana_airplay/media_player');
const { DlnaRenderer } = require('../apps/pllana_airplay/dlna_renderer');
const runtime = process.env.MGU_PLAYER_TEST_RUNTIME;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function run() {
    assert(runtime);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dlna-break-'));
    const file = path.join(dir, 'movie.mp4');
    cp.execFileSync('ffmpeg', ['-v','error','-f','lavfi','-i','testsrc2=size=640x360:rate=25',
        '-t','36','-c:v','libx264','-preset','ultrafast','-threads','2','-b:v','3500k','-g','25',
        '-pix_fmt','yuv420p','-movflags','+faststart',file]);
    const movie = fs.readFileSync(file), size = movie.length;
    const player = new MediaPlayer({ runtime, dataDir:dir, audioSink:'fakesink sync=true' });
    const dlna = new DlnaRenderer({ player, dataDir:dir, port:0, ssdpPort:0, allowLoopback:true,
        host:'127.0.0.1', interfaces:() => ({}) });
    let available = false, cut = false, requests = 0, at = 0, resumed = false;
    const server = http.createServer((req, res) => {
        const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
        const first = range ? Number(range[1]) : 0;
        const end = range && range[2] ? Number(range[2])+1 : size;
        const headers = { 'Content-Length':end-first, 'Accept-Ranges':'bytes', 'Content-Type':'video/mp4' };
        if (range) headers['Content-Range'] = 'bytes '+first+'-'+(end-1)+'/'+size;
        res.writeHead(range ? 206 : 200, headers);
        if (req.method === 'HEAD') return res.end();
        if (available) requests++;
        const limit = Math.floor(size / 2);
        if (available || end <= limit) return res.end(movie.slice(first,end));
        cut = true;
        if (first < limit) res.write(movie.slice(first,limit));
        else res.flushHeaders();
        // Leave the response open. Only a new request will receive the rest.
    });
    dlna.on('diagnostic', code => {
        console.log(code, player.state.position);
        if (code === 'dlna_resume_request') {
            at = dlna.recovery.point.position;
            available = true;
        }
        if (code === 'dlna_resume_progress') resumed = true;
    });
    try {
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        await dlna.start();
        player.setViewport(1280,480);
        dlna.action('AVTransport','SetAVTransportURI',{CurrentURI:'http://127.0.0.1:'+server.address().port+'/movie.mp4'},'127.0.0.1');
        dlna.action('AVTransport','Play',{Speed:'1'});
        const deadline = Date.now() + 65000;
        while (Date.now() < deadline && !(resumed && player.state.position > at+1 && player.state.frame)) await wait(100);
        assert(cut && requests > 0 && at > 1 && resumed && player.state.position > at+1 && player.state.frame);
        assert.strictEqual(dlna.transport.state,'PLAYING');
        console.log('HTTP feed interrupted, reconnected, video frames at', at, '->', player.state.position);
    } finally {
        await dlna.stop();
        await player.close();
        server.close();
        fs.rmSync(dir,{ recursive:true, force:true });
    }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
