'use strict';
const COLORS = { bg: '#080c12', card: '#111a26', edge: '#243346', ink: '#f1f5fa', muted: '#9aaec5', blue: '#73bcff', mint: '#70e0c2' };
const { ID: LOGO } = require('./brand_logo');
function text(c, str, x, y, size, color, opts) {
    return c.text(str, x, y, size, color, Object.assign({ font: 'airplay' }, opts));
}
function airplay(c, x, y, s, color) {
    c.strokeRoundRect(x, y, s, s * 0.64, s * 0.08, 2.5, color);
    c.fillRect(x + s * 0.23, y + s * 0.49, s * 0.54, s * 0.20, COLORS.card);
    c.quad([[x + s * 0.5, y + s * 0.45], [x + s * 0.73, y + s * 0.80],
        [x + s * 0.27, y + s * 0.80], [x + s * 0.5, y + s * 0.45]], color);
}
function modeCard(c, x, title, sub, kind) {
    c.roundRect(x, 325, 474, 116, 20, COLORS.card);
    c.strokeRoundRect(x, 325, 474, 116, 20, 1, COLORS.edge);
    if (kind === 'phone') {
        c.strokeRoundRect(x + 25, 352, 27, 48, 6, 2, COLORS.blue);
        c.line(x + 34, 393, x + 43, 393, 2, COLORS.blue);
    } else if (kind === 'audio') {
        c.line(x + 34, 356, x + 58, 350, 3, COLORS.mint);
        c.line(x + 34, 356, x + 34, 390, 3, COLORS.mint);
        c.line(x + 58, 350, x + 58, 384, 3, COLORS.mint);
        c.circle(x + 28, 392, 7, COLORS.mint);
        c.circle(x + 52, 386, 7, COLORS.mint);
    } else {
        c.roundRect(x + 21, 359, 43, 30, 8, '#d84c53');
        c.quad([[x + 39, 366], [x + 49, 374], [x + 39, 382], [x + 39, 366]], '#ffffff');
    }
    text(c, title, x + 83, 371, 27, COLORS.ink);
    text(c, sub, x + 83, 408, 22, COLORS.muted);
}
function shorten(value, count) {
    const chars = Array.from(value || '');
    return chars.length > count ? chars.slice(0, count - 1).join('') + '…' : chars.join('');
}
function fit(c, value, size, width, count) {
    let result = shorten(value, count);
    if (c.textWidth) while (result.length > 1 && c.textWidth(result, size, { font: 'airplay', literal: true }) > width) {
        count--; result = shorten(value, count);
    }
    return result;
}
function musicButton(c, x, width, label, action, enabled, active, onControl) {
    const color = !enabled ? '#617184' : active ? COLORS.mint : COLORS.ink;
    c.roundRect(x, 313, width, 77, 17, active && enabled ? '#173b36' : COLORS.card);
    c.strokeRoundRect(x, 313, width, 77, 17, 1, active && enabled ? '#397f70' : COLORS.edge);
    text(c, label, x + width / 2, 359, 25, color, { align: 'center' });
    if (enabled && onControl && c.target) c.target(x, 313, width, 77, () => onControl(action), 'music-' + action, 17);
}
function drawMusic(c, state, artwork, onControl) {
    const music = state.music || {}, controls = music.controls || {};
    c.roundRect(48, 111, 300, 300, 24, COLORS.card);
    if (!artwork || !artwork.draw(c, 48, 111, 300, 300)) {
        c.line(171, 199, 221, 186, 5, COLORS.blue);
        c.line(171, 199, 171, 292, 5, COLORS.blue);
        c.line(221, 186, 221, 279, 5, COLORS.blue);
        c.circle(155, 297, 16, COLORS.blue); c.circle(205, 284, 16, COLORS.blue);
    }
    text(c, fit(c, music.title || '音乐', 45, 1158, 46), 394, 171, 45, COLORS.ink, { literal: true });
    text(c, fit(c, music.artist || (state.connected ? '请在 iPhone 上选择音乐' : state.pin ? '请在 iPhone 上选择 AirPlay 音频' : '请按下方的“连接”'), 29, 1155, 67), 397, 224, 29, COLORS.muted, { literal: true });
    text(c, fit(c, music.album || (state.connected ? 'AirPlay 音频已连接' : state.pin && !music.title ? '配对码 ' + state.pin : ''), 25, 1155, 76), 397, 266, 25, COLORS.muted, { literal: true });
    musicButton(c, 394, 152, '上一首', 'previous', controls.previous, false, onControl);
    musicButton(c, 560, 194, music.playbackState === 'playing' ? '暂停' : music.playbackState === 'paused' || music.playbackState === 'stopped' ? '播放' : '播放 / 暂停', 'playPause', controls.playPause, false, onControl);
    musicButton(c, 768, 152, '下一首', 'next', controls.next, false, onControl);
    musicButton(c, 934, 272, '随机播放' + (music.shuffle === 0 ? ' 关' : music.shuffle === 1 ? ' 开' : ''), 'shuffle', controls.shuffle, music.shuffle === 1, onControl);
    musicButton(c, 1220, 332, '循环播放' + (music.repeat === 0 ? ' 关' : music.repeat === 1 ? ' 单曲' : music.repeat === 2 ? ' 全部' : ''), 'repeat', controls.repeat, music.repeat > 0, onControl);
    const available = Object.keys(controls).filter(key => controls[key]).length;
    text(c, state.sender === 'android' ? '手机播放，宝马扬声器输出' : available === 5 ? 'iPhone 播放，宝马扬声器输出' : available ? '更多功能请在 iPhone 上操作' : '请在 iPhone 上播放并允许远程控制', 397, 437, 23, COLORS.muted);
}
function drawHome(c, state, notice, logo, artwork, onControl) {
    const original = c, sy = Math.min(1, (c.h || 520) / 520);
    if (sy < 1) {
        // A short display has a smaller borderless body above the controls.
        // Compress the home/music layout too, rather than clipping its rows.
        const sized = (name, transform) => (...args) => original[name].apply(original, transform(args));
        const box = args => { args[1] *= sy; args[3] *= sy; return args; };
        c = {
            clear: color => original.clear(color),
            gradientRect: sized('gradientRect', box), fillRect: sized('fillRect', box),
            card: sized('card', args => { box(args); args[4] *= sy; return args; }),
            roundRect: sized('roundRect', args => { box(args); args[4] *= sy; return args; }),
            strokeRoundRect: sized('strokeRoundRect', args => { box(args); args[4] *= sy; args[5] *= sy; return args; }),
            line: sized('line', args => { args[1] *= sy; args[3] *= sy; args[4] *= sy; return args; }),
            circle: sized('circle', args => { args[1] *= sy; args[2] *= sy; return args; }),
            quad: (points, color) => original.quad(points.map(point => [point[0], point[1] * sy]), color),
            image: sized('image', args => { args[2] *= sy; args[4] *= sy; return args; }),
            text: sized('text', args => { args[2] *= sy; args[3] *= sy; return args; }),
        };
        if (original.target) c.target = sized('target', args => { box(args); if (args[6] !== undefined) args[6] *= sy; return args; });
        if (original.textWidth) c.textWidth = sized('textWidth', args => { args[1] *= sy; return args; });
        const imageBridge = bridge => bridge && { draw: (canvas, x, y, w, h) => bridge.draw(original, x, y * sy, w, h * sy) };
        logo = imageBridge(logo); artwork = imageBridge(artwork);
    }
    c.clear(COLORS.bg);
    c.gradientRect(0, 0, 1600, 520, [[0, '#111d2c'], [0.68, COLORS.bg], [1, '#0b141d']]);
    if (logo) logo.draw(c, 38, 18, 64, 64);
    else c.image(LOGO, 38, 18, 64, 64);
    text(c, 'PllanaCast CN', 119, 58, 24, COLORS.blue, { spacing: 1 });
    const audioOnly = state.mode === 'audio' || state.profile === 'audio', audioPlaying = state.phase === 'audio';
    const waiting = state.phase === 'waiting', loading = state.phase === 'loading';
    const busy = state.phase === 'starting' || state.phase === 'stopping' || state.phase === 'recovering' || loading;
    const connected = state.connected === true, android = state.sender === 'android';
    const status = state.phase === 'stopping' ? '正在断开…' : connected ? (android ? '手机已连接' : 'iPhone 已连接') : state.phase === 'error' ? '请检查连接' : busy ? '请稍候…' : waiting ? '等待投屏' : '未连接';
    c.roundRect(1274, 28, 278, 44, 22, COLORS.card);
    c.circle(1298, 50, 5, connected ? COLORS.mint : state.phase === 'error' ? '#ffb178' : COLORS.muted);
    text(c, status, 1316, 58, 22, connected ? COLORS.mint : COLORS.muted);

    if (audioOnly) drawMusic(c, state, artwork, onControl);
    else {
    text(c, '手机投屏', 48, 156, 62, COLORS.ink);
    text(c, '畅享车载影音', 48, 226, 62, COLORS.ink);
    text(c, '支持 AirPlay 和 DLNA 投屏', 51, 280, 28, COLORS.muted);
    modeCard(c, 48, '屏幕与视频', '屏幕镜像 / 视频投屏', 'phone');
    modeCard(c, 540, '聆听音乐', 'Spotify 或 YouTube Music', 'audio');

    c.card(1054, 100, 498, 341, 26, [[0, '#1b2e43'], [1, '#101b29']]);
    c.strokeRoundRect(1054, 100, 498, 341, 26, 1, '#30475e');
    text(c, connected ? (android ? '手机已连接' : 'iPhone 已连接') : state.pin ? 'PllanaCast CN' : '准备连接', 1084, 151, 29, COLORS.ink);
    if (connected) {
        const media = state.mode === 'hls' ? (loading ? '正在加载视频…' : '视频播放中') : state.mode === 'mirror' && state.frame ? '屏幕镜像中' : '等待音乐或视频';
        text(c, media, 1084, 194, 25, COLORS.mint);
        airplay(c, 1258, 225, 90, COLORS.mint);
        text(c, android ? '正在播放手机内容' : 'AirPlay 已连接', 1303, 356, 25, COLORS.ink, { align: 'center' });
        text(c, android ? '请在手机上控制或结束播放' : '请在 iPhone 上播放音乐或视频', 1303, 395, 22, COLORS.muted, { align: 'center' });
    } else if (state.pin) {
        text(c, audioOnly ? '在 iPhone 上选择音频输出' : '选择接收器并输入配对码', 1084, 192, 23, COLORS.muted);
        const code = String(state.pin);
        const gap = 10, cell = Math.min(62, (438 - (code.length - 1) * gap) / code.length);
        const left = 1303 - (code.length * cell + (code.length - 1) * gap) / 2;
        for (let i = 0; i < code.length; i++) {
            c.roundRect(left + i * (cell + gap), 222, cell, 84, 12, '#080f19');
            text(c, code[i], left + i * (cell + gap) + cell / 2, 283, 50, '#ffffff', { align: 'center', literal: true });
        }
        text(c, '连接宝马热点或同一无线网络', 1084, 356, 23, COLORS.muted);
        text(c, state.directVideo === false ? '无外网，继续使用镜像' : '安卓应用请选择接收器并输入配对码', 1084, 395, 23, COLORS.muted);
    } else {
        airplay(c, 1258, 201, 90, COLORS.blue);
        text(c, busy ? '正在准备连接' : '请按下方的“连接”', 1303, 337, 25, COLORS.ink, { align: 'center' });
        text(c, '请在 iPhone 上选择同一接收器', 1303, 389, 22, COLORS.muted, { align: 'center' });
    }
    }
    const errors = { runtime_missing: '未安装接收器', discovery_failed: '设备发现服务不可用',
        audio_not_configured: '未配置音频输出', backend_operation_failed: '接收服务操作失败，请重试',
        invalid_profile: '接收模式无效', invalid_video_viewport: '显示区域无效',
        launch_failed: '接收器启动失败', receiver_stop_failed: '无法停止接收器，请重试',
        media_unsupported: '接收器不支持此视频格式',
        media_failed: '视频加载失败，可重新投屏',
        receiver_failed: '连接已结束，请重新连接', backend_unavailable: '正在连接接收服务…',
        disconnect_failed: 'AirPlay 未完全断开，请再次选择“断开”',
        video_viewport_failed: '视频区域调整失败，请重新连接',
        receiver_recovering: '正在自动恢复接收服务…',
        music_control_failed: '音乐控制不可用，请在 iPhone 上操作' };
    const controlErrors = { music_control_failed: '音乐控制不可用，请在 iPhone 上操作',
        music_control_busy: '音乐控制繁忙，请稍候', music_control_stale: '正在更新音乐连接' };
    const controlError = audioOnly && state.music && controlErrors[state.music.controlError];
    text(c, notice || errors[state.viewportError] || errors[state.error] || (state.error && '接收异常，请重新连接') || controlError || (state.audioError ? '请重新连接以使用宝马扬声器' : !connected && state.p2pText || 'Leon Pllana IT-Solutions'), 50, 490, 24,
        notice || state.viewportError || state.error || state.audioError || controlError ? '#ffbc8e' : COLORS.muted);
    text(c, 'pllana.io', 1552, 490, 24, COLORS.blue, { align: 'right' });
}
module.exports = { drawHome };
