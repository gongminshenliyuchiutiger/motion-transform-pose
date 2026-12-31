/**
 * Motion Transform Pose — 左下角 LiyuChillGuy 吉祥物互動與全域自由拖曳控制器
 * 支援滑鼠/觸控移動至頁面任意位置、視窗邊界防護、懸停霓虹彩色發光抖動、
 * 雙擊返回左下角、鍵盤方向鍵移動，以及變身/拍照時同步興奮慶祝。
 */
(function (global) {
    'use strict';

    class MascotController {
        constructor(element) {
            this.el = element;
            if (!this.el) return;

            this.isDragging = false;
            this.hasMovedCustom = false;
            this.pointerId = null;
            this.startX = 0;
            this.startY = 0;
            this.originLeft = 0;
            this.originTop = 0;
            this.dragThresholdPassed = false;
            this.exciteTimer = null;

            this._bindEvents();
        }

        _bindEvents() {
            this.el.addEventListener('pointerdown', (e) => this._onPointerDown(e));
            global.addEventListener('pointermove', (e) => this._onPointerMove(e));
            global.addEventListener('pointerup', (e) => this._onPointerUp(e));
            global.addEventListener('pointercancel', (e) => this._onPointerUp(e));

            // 雙擊返回左下角
            this.el.addEventListener('dblclick', (e) => {
                e.preventDefault();
                this.resetToBottomLeft();
            });

            // 視窗縮放時維持吉祥物於可視範圍內
            global.addEventListener('resize', () => {
                if (this.hasMovedCustom) {
                    this._clampToViewport();
                }
            });

            // 鍵盤操作支援：方向鍵自由移動、R 鍵返回左下角
            this.el.addEventListener('keydown', (e) => {
                const step = 22;
                if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                    e.preventDefault();
                    const rect = this.el.getBoundingClientRect();
                    this._switchToAbsolute(rect.left, rect.top);
                    let nextLeft = rect.left;
                    let nextTop = rect.top;
                    if (e.key === 'ArrowLeft') nextLeft -= step;
                    if (e.key === 'ArrowRight') nextLeft += step;
                    if (e.key === 'ArrowUp') nextTop -= step;
                    if (e.key === 'ArrowDown') nextTop += step;
                    this._setPosition(nextLeft, nextTop);
                } else if (e.key.toLowerCase() === 'r') {
                    this.resetToBottomLeft();
                }
            });
        }

        _onPointerDown(e) {
            if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') {
                return;
            }
            this.pointerId = e.pointerId;
            this.isDragging = true;
            this.dragThresholdPassed = false;
            this.startX = e.clientX;
            this.startY = e.clientY;

            const rect = this.el.getBoundingClientRect();
            this.originLeft = rect.left;
            this.originTop = rect.top;

            try {
                this.el.setPointerCapture(e.pointerId);
            } catch (_) {
                // 忽略不支援 pointer capture 的環境
            }
        }

        _onPointerMove(e) {
            if (!this.isDragging || e.pointerId !== this.pointerId) return;

            const dx = e.clientX - this.startX;
            const dy = e.clientY - this.startY;

            if (!this.dragThresholdPassed && Math.hypot(dx, dy) > 4) {
                this.dragThresholdPassed = true;
                this.el.classList.add('is-dragging');
                this._switchToAbsolute(this.originLeft, this.originTop);
            }

            if (this.dragThresholdPassed) {
                e.preventDefault();
                this._setPosition(this.originLeft + dx, this.originTop + dy);
            }
        }

        _onPointerUp(e) {
            if (!this.isDragging || e.pointerId !== this.pointerId) return;

            this.isDragging = false;
            this.el.classList.remove('is-dragging');

            try {
                this.el.releasePointerCapture(e.pointerId);
            } catch (_) {
                // 忽略釋放例外
            }

            // 輕點未拖曳時觸發霓虹發光抖動慶祝
            if (!this.dragThresholdPassed) {
                this.triggerExcitement(1000);
            }
            this.pointerId = null;
        }

        _switchToAbsolute(left, top) {
            this.hasMovedCustom = true;
            this.el.style.bottom = 'auto';
            this.el.style.right = 'auto';
            this._setPosition(left, top);
        }

        _setPosition(left, top) {
            const rect = this.el.getBoundingClientRect();
            const pad = 8;
            const maxLeft = Math.max(pad, global.innerWidth - rect.width - pad);
            const maxTop = Math.max(pad, global.innerHeight - rect.height - pad);
            const clampedLeft = Math.min(Math.max(pad, left), maxLeft);
            const clampedTop = Math.min(Math.max(pad, top), maxTop);

            this.el.style.left = `${clampedLeft}px`;
            this.el.style.top = `${clampedTop}px`;
        }

        _clampToViewport() {
            const rect = this.el.getBoundingClientRect();
            this._setPosition(rect.left, rect.top);
        }

        resetToBottomLeft() {
            this.hasMovedCustom = false;
            this.el.style.left = '';
            this.el.style.top = '';
            this.el.style.bottom = '';
            this.el.style.right = '';
            this.triggerExcitement(850);
        }

        /**
         * 觸發吉祥物霓虹彩色發光與興奮抖動
         */
        triggerExcitement(durationMs = 1100) {
            if (!this.el) return;
            this.el.classList.add('mascot-excited');
            if (this.exciteTimer) clearTimeout(this.exciteTimer);
            this.exciteTimer = setTimeout(() => {
                this.el.classList.remove('mascot-excited');
            }, durationMs);
        }
    }

    global.MascotController = MascotController;
})(window);
