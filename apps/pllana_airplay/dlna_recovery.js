'use strict';
// Observe the native timeline, never the frequency of SOAP polling. Only a
// seekable video with a known duration and proven progress can be reloaded.
const BACKOFF_MS = [1000, 4000, 10000];
const STALL_MS = 15000;
class DlnaRecovery {
    constructor(renderer, timers) {
        this.renderer = renderer;
        this.timers = timers || { setTimeout, clearTimeout };
        this.reset();
    }
    reset() {
        this.cancelTimer();
        this.point = null;
        this.attempt = 0;
        this.reloading = false;
    }
    cancelTimer() {
        if (this.timer) this.timers.clearTimeout(this.timer);
        this.timer = null;
        this.waiting = false;
    }
    later(ms, fn) {
        this.cancelTimer();
        const r = this.renderer, epoch = r.epoch;
        const timer = this.timer = this.timers.setTimeout(() => {
            if (this.timer !== timer || r.epoch !== epoch || !r.running || !r.transport.want) return;
            this.timer = null;
            this.waiting = false;
            fn();
        }, ms);
        if (timer.unref) timer.unref();
    }
    progress(s) {
        const r = this.renderer;
        if (!r.running || !r.transport.want || s.state !== 'playing' || s.error) return;
        if (this.waiting && this.point && s.position > this.point.position) {
            this.cancelTimer();
            r.emit('diagnostic', 'dlna_progress_before_retry');
            r.transport.start = 0;
            r.transport.state = 'PLAYING';
            r.changed();
        }
        if (s.media !== 'video' || !s.seekable || r.isImage() || !(s.duration > 0)) {
            this.reset();
            return;
        }
        if (s.position <= 0 || this.waiting) return;
        if (s.position >= s.duration - 2) { this.reset(); return; }
        if (this.point && s.position <= this.point.position) return;
        if (this.reloading) {
            this.reloading = false;
            r.emit('diagnostic', 'dlna_resume_progress');
        }
        this.point = { position: s.position, duration: s.duration };
        this.watch();
    }
    watch() {
        // A stalled player may stay in PLAYING or BUFFERING without an error.
        this.later(STALL_MS, () => {
            const r = this.renderer, s = r.player.state;
            if (s.error || !['playing', 'buffering', 'loading'].includes(s.state)) return;
            if (!this.retry('stall') && this.reloading) {
                r.stopPlayback(false);
                r.transport.status = 'ERROR_OCCURRED';
                r.changed();
            }
        });
    }
    retry(reason) {
        const r = this.renderer, t = r.transport;
        if (!t.want || !r.running || !this.point) return false;
        if (this.waiting) return true;
        if (this.attempt >= BACKOFF_MS.length) {
            r.emit('diagnostic', 'dlna_resume_exhausted');
            return false;
        }
        t.state = 'TRANSITIONING';
        t.start = this.point.position;
        r.emit('diagnostic', 'dlna_retry_' + reason + '_' + (this.attempt + 1));
        this.later(BACKOFF_MS[this.attempt], () => {
            this.attempt++;
            this.reloading = true;
            this.watch();
            r.emit('diagnostic', 'dlna_resume_request');
            r.load(true, true);
            r.changed();
        });
        this.waiting = true;
        r.changed();
        return true;
    }
}
module.exports = { DlnaRecovery };
