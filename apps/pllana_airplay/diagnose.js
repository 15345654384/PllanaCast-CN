'use strict';
// Explains in the app why the receiver service cannot be reached, from what
// the receiver runtime writes (/run/pllana-airplay/status.json) and which
// runtime is installed. Read-only; returns '' when there is nothing to say.
const fs = require('fs');
const STATUS = '/run/pllana-airplay/status.json';
const RECEIVER = '/var/opt/pllana-airplay-receiver/current/component.json';
const OLD = '/var/opt/mgu-airplay/current/component.json';
function readJson(io, file) {
    try { const text = io.readFileSync(file, 'utf8'); return text.length < 65536 ? JSON.parse(text) : null; } catch (e) { return null; }
}
function diagnose(uid, io) {
    io = io || fs;
    const receiver = readJson(io, RECEIVER), old = readJson(io, OLD), status = readJson(io, STATUS);
    if (!receiver && !old) return '缺少接收器，请在商店安装配套接收器';
    if (receiver && status && typeof status.state === 'string') {
        const other = Number.isInteger(status.uid) && status.uid !== uid;
        switch (status.state) {
            case 'waiting_for_app': return '接收器等待应用注册，请重启车机';
            case 'app_identity_invalid': return '无法确定应用标识 (' + String(status.error || '').slice(0, 40) + ').';
            case 'starting': return '接收服务正在启动…';
            case 'backend_launch_failed': return '接收服务启动失败 ' + String(status.error || '').slice(0, 60);
            case 'backend_exited': return '接收服务已退出 (代码 ' + (status.signal || status.code) + ') 正在重启…';
            case 'running': if (other) return '接收器用户标识 ' + status.uid + '，应用用户标识 ' + uid + '，请重启车机'; break;
            case 'stopped': return '接收服务已停止，请重启车机';
        }
        return '';
    }
    if (receiver) return '接收服务启动中，尚无状态';
    const bound = /UID (\d+)/.exec(String(old.description || ''));
    if (bound && Number(bound[1]) !== uid)
        return '旧版接收器用户标识 ' + bound[1] + ' (应用 ' + uid + ')，请安装配套接收器';
    return '旧版接收器 ' + (old.version || '') + ' 无响应，请安装配套接收器';
}
// Miracast pre-check written by the receiver runtime (p2p_probe.js).
const P2P = '/run/pllana-airplay/p2p.json';
function wifiDirect(io) {
    const record = readJson(io || fs, P2P);
    const texts = { concurrent: '无线直连可与热点同时使用',
        exclusive: '使用无线直连需关闭热点', unsupported: '无线芯片不支持无线直连' };
    return record && texts[record.summary] || '';
}
module.exports = { diagnose, wifiDirect, STATUS, RECEIVER, OLD, P2P };
