/**
 * Motion Transform Pose — Web Audio 變身音效與拍攝音效合成引擎
 * 零外部音檔依賴，並支援輸出 MediaStream 音軌供錄影即時同步收音。
 */
(function (global) {
    'use strict';

    class TransformAudioEngine {
        constructor() {
            this.ctx = null;
            this.masterGain = null;
            this.recordDest = null;
            this.muted = false;
            this.volume = 0.75;
        }

        /**
         * 確保 AudioContext 已初始化並喚醒（須於使用者互動後觸發）
         */
        ensureContext() {
            if (!this.ctx) {
                const AudioCtx = global.AudioContext || global.webkitAudioContext;
                if (!AudioCtx) return null;
                this.ctx = new AudioCtx();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = this.muted ? 0 : this.volume;
                this.masterGain.connect(this.ctx.destination);

                // 建立錄影混音輸出節點（若瀏覽器支援）
                if (typeof this.ctx.createMediaStreamDestination === 'function') {
                    this.recordDest = this.ctx.createMediaStreamDestination();
                    this.masterGain.connect(this.recordDest);
                }
            }

            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            return this.ctx;
        }

        /**
         * 取得可供 MediaRecorder 混音的音訊串流
         */
        getRecordingAudioTrack() {
            this.ensureContext();
            if (!this.recordDest || !this.recordDest.stream) return null;
            const tracks = this.recordDest.stream.getAudioTracks();
            return tracks.length > 0 ? tracks[0] : null;
        }

        setVolume(val) {
            this.volume = Math.max(0, Math.min(1, val));
            if (this.masterGain && this.ctx && !this.muted) {
                this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
            }
        }

        setMuted(isMuted) {
            this.muted = Boolean(isMuted);
            if (this.masterGain && this.ctx) {
                this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
            }
        }

        /**
         * 建立白噪音緩衝區供爆炸、音爆、疾風與快門使用
         */
        _createNoiseBuffer(durationSec) {
            const ctx = this.ctx;
            const sampleRate = ctx.sampleRate;
            const length = Math.floor(sampleRate * durationSec);
            const buffer = ctx.createBuffer(1, length, sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < length; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            return buffer;
        }

        /**
         * 播放各角色專屬變身 / 大招爆發音效
         */
        playHeroTransform(heroId) {
            if (this.muted) return;
            const ctx = this.ensureContext();
            if (!ctx) return;

            const now = ctx.currentTime;
            switch (heroId) {
                case 'superman':
                    this._fxSuperman(ctx, now);
                    break;
                case 'kong':
                    this._fxKong(ctx, now);
                    break;
                case 'ironman':
                    this._fxIronman(ctx, now);
                    break;
                case 'sailormoon':
                    this._fxSailorMoon(ctx, now);
                    break;
                case 'saiyan':
                    this._fxSaiyan(ctx, now);
                    break;
                case 'ninja':
                    this._fxNinja(ctx, now);
                    break;
                case 'rider':
                    this._fxRider(ctx, now);
                    break;
                case 'chilltiger':
                default:
                    this._fxChillTiger(ctx, now);
                    break;
            }
        }

        /** 超人：音爆上升 + 英雄銅管和弦 */
        _fxSuperman(ctx, now) {
            // 音爆衝擊
            const noise = ctx.createBufferSource();
            noise.buffer = this._createNoiseBuffer(0.6);
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(180, now);
            filter.frequency.exponentialRampToValueAtTime(2400, now + 0.35);
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(0.01, now);
            ng.gain.linearRampToValueAtTime(0.45, now + 0.08);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
            noise.connect(filter).connect(ng).connect(this.masterGain);
            noise.start(now);

            // 英雄光輝和弦 C5-G5-C6
            [261.63, 392.0, 523.25].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq * 0.96, now + idx * 0.05);
                osc.frequency.exponentialRampToValueAtTime(freq, now + idx * 0.05 + 0.14);

                const lp = ctx.createBiquadFilter();
                lp.type = 'lowpass';
                lp.frequency.setValueAtTime(1900, now);

                g.gain.setValueAtTime(0.001, now + idx * 0.05);
                g.gain.linearRampToValueAtTime(0.16, now + idx * 0.05 + 0.07);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

                osc.connect(lp).connect(g).connect(this.masterGain);
                osc.start(now + idx * 0.05);
                osc.stop(now + 0.9);
            });
        }

        /** 金剛：捶胸重擊 + 低沉巨獸吼聲 */
        _fxKong(ctx, now) {
            // 雙重捶胸低音
            [0, 0.17].forEach((offset) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(135, now + offset);
                osc.frequency.exponentialRampToValueAtTime(36, now + offset + 0.22);
                g.gain.setValueAtTime(0.55, now + offset);
                g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.25);
                osc.connect(g).connect(this.masterGain);
                osc.start(now + offset);
                osc.stop(now + offset + 0.26);
            });

            // 巨獸低頻震吼
            const roar = ctx.createOscillator();
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            const g = ctx.createGain();

            roar.type = 'sawtooth';
            roar.frequency.setValueAtTime(155, now + 0.26);
            roar.frequency.exponentialRampToValueAtTime(68, now + 0.95);

            lfo.frequency.value = 28;
            lfoGain.gain.value = 18;
            lfo.connect(lfoGain).connect(roar.frequency);

            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(620, now + 0.26);

            g.gain.setValueAtTime(0.01, now + 0.26);
            g.gain.linearRampToValueAtTime(0.32, now + 0.36);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.98);

            roar.connect(lp).connect(g).connect(this.masterGain);
            roar.start(now + 0.26);
            lfo.start(now + 0.26);
            roar.stop(now + 1.0);
            lfo.stop(now + 1.0);
        }

        /** 鋼鐵人：裝甲卡榫聲 + 掌心衝擊炮聚能上升發射 */
        _fxIronman(ctx, now) {
            // 掌心反應爐高頻聚能上升
            const charge = ctx.createOscillator();
            const cg = ctx.createGain();
            charge.type = 'sine';
            charge.frequency.setValueAtTime(320, now);
            charge.frequency.exponentialRampToValueAtTime(2800, now + 0.42);
            cg.gain.setValueAtTime(0.01, now);
            cg.gain.linearRampToValueAtTime(0.28, now + 0.36);
            cg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
            charge.connect(cg).connect(this.masterGain);
            charge.start(now);
            charge.stop(now + 0.5);

            // 脈衝砲轟擊
            const blast = ctx.createBufferSource();
            blast.buffer = this._createNoiseBuffer(0.38);
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(1600, now + 0.38);
            bp.frequency.exponentialRampToValueAtTime(240, now + 0.72);
            const bg = ctx.createGain();
            bg.gain.setValueAtTime(0.001, now + 0.38);
            bg.gain.linearRampToValueAtTime(0.45, now + 0.41);
            bg.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
            blast.connect(bp).connect(bg).connect(this.masterGain);
            blast.start(now + 0.38);
        }

        /** 美少女戰士：星光水晶夢幻變身琶音 */
        _fxSailorMoon(ctx, now) {
            const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
            notes.forEach((freq, i) => {
                const t = now + i * 0.068;
                const osc = ctx.createOscillator();
                const osc2 = ctx.createOscillator();
                const g = ctx.createGain();

                osc.type = 'triangle';
                osc2.type = 'sine';
                osc.frequency.setValueAtTime(freq, t);
                osc2.frequency.setValueAtTime(freq * 2, t);

                g.gain.setValueAtTime(0.001, t);
                g.gain.linearRampToValueAtTime(0.18, t + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);

                osc.connect(g);
                osc2.connect(g);
                g.connect(this.masterGain);
                osc.start(t);
                osc2.start(t);
                osc.stop(t + 0.48);
                osc2.stop(t + 0.48);
            });
        }

        /** 超級賽亞人：爆氣震動 + 高壓閃電霹靂 */
        _fxSaiyan(ctx, now) {
            const noise = ctx.createBufferSource();
            noise.buffer = this._createNoiseBuffer(0.85);
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(280, now);
            lp.frequency.exponentialRampToValueAtTime(2200, now + 0.35);
            lp.frequency.exponentialRampToValueAtTime(420, now + 0.85);

            const g = ctx.createGain();
            g.gain.setValueAtTime(0.01, now);
            g.gain.linearRampToValueAtTime(0.42, now + 0.16);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.84);
            noise.connect(lp).connect(g).connect(this.masterGain);
            noise.start(now);

            // 閃電劈啪聲
            [0.08, 0.24, 0.44].forEach((offset) => {
                const zap = ctx.createOscillator();
                const zg = ctx.createGain();
                zap.type = 'square';
                zap.frequency.setValueAtTime(1900, now + offset);
                zap.frequency.exponentialRampToValueAtTime(180, now + offset + 0.11);
                zg.gain.setValueAtTime(0.15, now + offset);
                zg.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
                zap.connect(zg).connect(this.masterGain);
                zap.start(now + offset);
                zap.stop(now + offset + 0.13);
            });
        }

        /** 疾風忍者：結印梆子聲 + 煙霧疾風 */
        _fxNinja(ctx, now) {
            [0, 0.1, 0.2].forEach((offset, idx) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(620 + idx * 140, now + offset);
                osc.frequency.exponentialRampToValueAtTime(280, now + offset + 0.07);
                g.gain.setValueAtTime(0.26, now + offset);
                g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
                osc.connect(g).connect(this.masterGain);
                osc.start(now + offset);
                osc.stop(now + offset + 0.09);
            });

            const whoosh = ctx.createBufferSource();
            whoosh.buffer = this._createNoiseBuffer(0.45);
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(2600, now + 0.26);
            bp.frequency.exponentialRampToValueAtTime(320, now + 0.68);
            const wg = ctx.createGain();
            wg.gain.setValueAtTime(0.36, now + 0.26);
            wg.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
            whoosh.connect(bp).connect(wg).connect(this.masterGain);
            whoosh.start(now + 0.26);
        }

        /** 假面騎士：腰帶渦輪啟動電子音 */
        _fxRider(ctx, now) {
            const notes = [330, 440, 554.37, 659.25, 880];
            notes.forEach((freq, i) => {
                const t = now + i * 0.07;
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.18, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
                osc.connect(g).connect(this.masterGain);
                osc.start(t);
                osc.stop(t + 0.15);
            });
        }

        /** 秋老虎彩蛋變身：復古彩虹派對和弦 */
        _fxChillTiger(ctx, now) {
            const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
            notes.forEach((freq, i) => {
                const t = now + i * 0.06;
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'square';
                const lp = ctx.createBiquadFilter();
                lp.type = 'lowpass';
                lp.frequency.value = 2200;
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.14, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
                osc.connect(lp).connect(g).connect(this.masterGain);
                osc.start(t);
                osc.stop(t + 0.36);
            });
        }

        /** 倒數滴答聲 */
        playTick(isFinal = false) {
            if (this.muted) return;
            const ctx = this.ensureContext();
            if (!ctx) return;

            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(isFinal ? 1320 : 880, now);
            g.gain.setValueAtTime(0.24, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.22 : 0.12));
            osc.connect(g).connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.24);
        }

        /** 逼真清脆相機快門聲 */
        playShutter() {
            if (this.muted) return;
            const ctx = this.ensureContext();
            if (!ctx) return;

            const now = ctx.currentTime;
            [0, 0.065].forEach((offset, idx) => {
                const noise = ctx.createBufferSource();
                noise.buffer = this._createNoiseBuffer(0.06);
                const hp = ctx.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = idx === 0 ? 1400 : 2100;
                const g = ctx.createGain();
                g.gain.setValueAtTime(idx === 0 ? 0.42 : 0.28, now + offset);
                g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.055);
                noise.connect(hp).connect(g).connect(this.masterGain);
                noise.start(now + offset);
            });
        }

        /** 錄影開始/結束提示音 */
        playRecordCue(isStarting) {
            if (this.muted) return;
            const ctx = this.ensureContext();
            if (!ctx) return;

            const now = ctx.currentTime;
            const freqs = isStarting ? [587.33, 880] : [880, 523.25];
            freqs.forEach((freq, i) => {
                const t = now + i * 0.09;
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.2, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
                osc.connect(g).connect(this.masterGain);
                osc.start(t);
                osc.stop(t + 0.14);
            });
        }
    }

    global.TransformAudioEngine = TransformAudioEngine;
})(window);
