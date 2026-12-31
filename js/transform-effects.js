/**
 * Motion Transform Pose — 八大英雄體感變身特效、相框濾鏡、特效文字與吉祥物合影渲染引擎
 * 包含：超人、金剛、鋼鐵人、美少女戰士、超級賽亞人、疾風忍者、假面騎士、秋老虎
 */
(function (global) {
    'use strict';

    // 八大變身角色設定清單（含各角色「指定觸發姿勢」與 3D 必殺特效名稱）
    const HERO_ROSTER = [
        {
            id: 'ironman',
            name: '鋼鐵人',
            enName: 'IRON ARMOR',
            sub: '3D 開面裝甲與反應爐',
            icon: 'fa-solid fa-robot',
            primary: '#ff3b30',
            secondary: '#00f0ff',
            accent: '#ffd000',
            triggerPoses: ['power_spread', 'hands_up'],
            specialName: '3D 雙掌離子衝擊炮！',
            instruction: '自由擺拍即可穿戴 3D 裝甲；比出「雙臂展開」或「雙手高舉」觸發 3D 離子衝擊炮！',
            defaultSlogan: 'I AM IRON HERO!',
            slogans: ['I AM IRON HERO!', '反應爐 300% 滿載！', '3D 裝甲合體完畢！', '雙掌衝擊炮發射！']
        },
        {
            id: 'superman',
            name: '超人',
            enName: 'SUPER HERO',
            sub: '3D 紅披風與鑽石徽章',
            icon: 'fa-solid fa-bolt',
            primary: '#1a75ff',
            secondary: '#ff2a2a',
            accent: '#ffd60a',
            triggerPoses: ['sky_point', 'hands_up'],
            specialName: '3D 熱視線與音爆起飛！',
            instruction: '自由擺拍即可披上 3D 紅披風；比出「單手指天」或「雙手高舉」觸發 3D 熱視線與音爆！',
            defaultSlogan: '超人起飛！拯救世界！',
            slogans: ['超人起飛！拯救世界！', '鋼鐵之軀覺醒！', '熱視線全面鎖定！', 'UP UP AND AWAY!']
        },
        {
            id: 'kong',
            name: '金剛',
            enName: 'KING BEAST',
            sub: '3D 王冠與熔岩巨拳',
            icon: 'fa-solid fa-paw',
            primary: '#ff7b00',
            secondary: '#ffbe0b',
            accent: '#ff2e63',
            triggerPoses: ['cross_chest', 'power_spread'],
            specialName: '3D 狂暴熔岩震波！',
            instruction: '自由擺拍即戴上 3D 王冠巨拳；比出「胸前交叉」或「雙臂展開」引爆 3D 熔岩震波！',
            defaultSlogan: '地表最強狂暴金剛！',
            slogans: ['地表最強狂暴金剛！', '巨獸咆哮！震碎全場！', 'KING OF MONSTERS!', '雙拳碎岩衝擊波！']
        },
        {
            id: 'sailormoon',
            name: '美少女戰士',
            enName: 'MOON PRISM',
            sub: '3D 月冠與銀水晶',
            icon: 'fa-solid fa-moon',
            primary: '#ff4fa3',
            secondary: '#ffe066',
            accent: '#b56bff',
            triggerPoses: ['sky_point', 'hands_up'],
            specialName: '3D 月光魔法星杖！',
            instruction: '自由擺拍即穿戴 3D 月冠蝴蝶結；比出「單手指天」或「雙手高舉」召喚 3D 月光星杖！',
            defaultSlogan: '代替月亮懲罰你！',
            slogans: ['代替月亮懲罰你！', '月光菱鏡威力變身！', '愛與正義的星光！', 'MOON PRISM POWER!']
        },
        {
            id: 'saiyan',
            name: '超級賽亞人',
            enName: 'SUPER AURA',
            sub: '3D 黃金怒髮與肩甲',
            icon: 'fa-solid fa-fire-flame-curved',
            primary: '#ffbe0b',
            secondary: '#00e5ff',
            accent: '#ffffff',
            triggerPoses: ['kame_charge', 'hands_up'],
            specialName: '3D 終極龜派氣功球！',
            instruction: '自由擺拍即變身 3D 黃金怒髮；比出「雙掌集氣」或「雙手高舉」凝聚 3D 龜派氣功球！',
            defaultSlogan: '戰鬥力突破 9000！',
            slogans: ['戰鬥力突破 9000！', '超級賽亞人覺醒！', '終極能量氣功波！', 'LIMIT BREAKER!']
        },
        {
            id: 'ninja',
            name: '疾風忍者',
            enName: 'SHADOW NINJA',
            sub: '3D 銀鋼護額與忍甲',
            icon: 'fa-solid fa-user-ninja',
            primary: '#ff4757',
            secondary: '#a855f7',
            accent: '#00f0ff',
            triggerPoses: ['cross_chest', 'kame_charge'],
            specialName: '3D 疾風螺旋能量丸！',
            instruction: '自由擺拍即戴上 3D 銀鋼護額；比出「胸前聚能」或「雙掌集氣」啟動 3D 螺旋丸！',
            defaultSlogan: '忍法！超帥變身之術！',
            slogans: ['忍法！超帥變身之術！', '影分身大合影！', '疾風螺旋能量丸！', 'SHADOW CLONE POSE!']
        },
        {
            id: 'rider',
            name: '假面騎士',
            enName: 'CYBER RIDER',
            sub: '3D 開面戰盔與腰帶',
            icon: 'fa-solid fa-motorcycle',
            primary: '#39ff14',
            secondary: '#00f0ff',
            accent: '#ff2e93',
            triggerPoses: ['cross_chest', 'hands_up'],
            specialName: '3D 騎士電漿加速環！',
            instruction: '自由擺拍即戴上 3D 上掀戰盔與腰帶；比出「胸前交叉」或「雙手高舉」展開 3D 電漿環！',
            defaultSlogan: 'HENSHIN！騎士變身！',
            slogans: ['HENSHIN！騎士變身！', '騎士必殺電漿踢！', '腰帶渦輪全速運轉！', 'CYBER RIDER GO!']
        },
        {
            id: 'chilltiger',
            name: '秋老虎',
            enName: 'CHILL TIGER',
            sub: '3D 虎耳潮鏡與金墜',
            icon: 'fa-solid fa-crown',
            primary: '#ff8c00',
            secondary: '#00f0ff',
            accent: '#ff2e93',
            triggerPoses: ['hands_up', 'power_spread', 'sky_point'],
            specialName: '3D 秋老虎彩虹派對！',
            instruction: '自由擺拍即戴上 3D 虎耳與透光潮鏡；比出「舉手」或「展開雙臂」開啟 3D 彩虹星環！',
            defaultSlogan: '快樂鯉魚秋老虎駕到！',
            slogans: ['快樂鯉魚秋老虎駕到！', 'CHILL 到最高點！', '霓虹虎王全場焦點！', 'STAY CHILL & COOL!']
        }
    ];

    // 八款精選特效字體設定
    const FX_FONT_CATALOG = {
        sans:        { label: '經典粗黑', weight: '900', family: '"Noto Sans TC", sans-serif', scale: 1.00 },
        comic_heavy: { label: '漫畫超粗', weight: '400', family: '"Dela Gothic One", "Noto Sans TC", sans-serif', scale: 0.96 },
        brush:       { label: '豪邁書法', weight: '400', family: '"Yuji Mai", "Noto Serif TC", serif', scale: 1.08 },
        cute:        { label: '可愛手寫', weight: '400', family: '"Hachi Maru Pop", "Noto Sans TC", cursive', scale: 0.98 },
        pixel:       { label: '復古像素', weight: '400', family: '"DotGothic16", "Noto Sans TC", monospace', scale: 1.02 },
        sci_fi:      { label: '科幻機甲', weight: '900', family: '"Orbitron", "Noto Sans TC", sans-serif', scale: 0.95 },
        poster:      { label: '美漫海報', weight: '400', family: '"Bangers", "Dela Gothic One", "Noto Sans TC", cursive', scale: 1.12 },
        serif:       { label: '史詩明體', weight: '900', family: '"Noto Serif TC", serif', scale: 1.02 }
    };

    const FUN_GLOBAL_SLOGANS = [
        '今天我就是主角！',
        '英雄戰隊全員變身！',
        '變身成功！帥炸全場！',
        '這張一定要發限動！',
        '復仇者小隊集結合影！',
        '快樂鯉魚秋老虎萬歲！'
    ];

    function getHeroById(id) {
        return HERO_ROSTER.find((h) => h.id === id) || HERO_ROSTER[0];
    }

    class TransformEffectsRenderer {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.width = canvas.width;
            this.height = canvas.height;

            // 初始化 Three.js 真 3D 立體裝甲引擎（若瀏覽器支援 WebGL 則全面啟用 3D PBR 裝備！）
            this.hero3D = typeof global.Hero3DEngine === 'function'
                ? new global.Hero3DEngine(this.width, this.height)
                : null;
            this.is3DActive = Boolean(this.hero3D && this.hero3D.available);

            // 載入並淨化合影專用吉祥物圖像（移除 Adobe Illustrator foreignObject 避免污染 Canvas 導致拍照/錄影受限）
            this.mascotSprite = null;
            this.mascotLoaded = false;
            this._loadCleanMascotSprite('image/LiyuChillGuy.svg');

            // 動態粒子與變身爆發狀態
            this.particles = [];
            this.burstTimer = 0; // 0..1.35 秒
            this.burstMax = 1.35;
            this.burstHeroId = 'ironman';

            // 特效文字與合影吉祥物可拖曳位置（正規化 0..1）
            this.textPos = { x: 0.5, y: 0.84 };
            this.mascotPos = { x: 0.88, y: 0.77 };
            this.lastTextBounds = null;
            this.lastMascotBounds = null;
        }

        /**
         * 觸發一次華麗變身大爆發動畫（衝擊波 + 煙火粒子 + 震動）
         */
        triggerBurst(heroId, centerNorm = { x: 0.5, y: 0.45 }) {
            this.burstTimer = this.burstMax;
            this.burstHeroId = heroId;
            const hero = getHeroById(heroId);
            const cx = centerNorm.x * this.width;
            const cy = centerNorm.y * this.height;
            this.burstCenterPx = { x: cx, y: cy };

            for (let i = 0; i < 65; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 180 + Math.random() * 520;
                const colors = [hero.primary, hero.secondary, hero.accent, '#ffffff'];
                this.particles.push({
                    x: cx,
                    y: cy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 40,
                    size: 4 + Math.random() * 10,
                    life: 0.55 + Math.random() * 0.7,
                    maxLife: 1.25,
                    color: colors[i % colors.length],
                    shape: heroId === 'sailormoon' ? 'star' : (heroId === 'ninja' ? 'petal' : 'spark'),
                    rot: Math.random() * Math.PI * 2,
                    vrot: (Math.random() - 0.5) * 9
                });
            }
        }

        setTextPresetPosition(preset) {
            if (preset === 'top') this.textPos = { x: 0.5, y: 0.16 };
            else if (preset === 'bottom') this.textPos = { x: 0.5, y: 0.84 };
            else if (preset === 'topleft') this.textPos = { x: 0.28, y: 0.20 };
            else if (preset === 'topright') this.textPos = { x: 0.72, y: 0.20 };
        }

        resetOverlayPositions() {
            this.textPos = { x: 0.5, y: 0.84 };
            this.mascotPos = { x: 0.88, y: 0.77 };
        }

        /**
         * 主渲染流程：每幀將背景、1~4 位玩家變身裝甲、姿勢教學虛線導引、爆發光環、相框、吉祥物與文字合成至同一 Canvas
         */
        render(dtSec, nowMs, state) {
            const ctx = this.ctx;
            const W = this.width;
            const H = this.height;
            const t = nowMs * 0.001;
            const players = state.poseData.players || [];
            const playerHeroes = state.playerHeroes || [state.heroId || 'ironman'];
            const primaryHero = getHeroById(state.heroId || playerHeroes[0]);
            const intensity = state.fxIntensity || 1;

            if (this.burstTimer > 0) {
                this.burstTimer = Math.max(0, this.burstTimer - dtSec);
            }
            const burstRatio = this.burstTimer / this.burstMax;

            ctx.save();

            // 變身爆發微震動（Screen Shake）
            if (burstRatio > 0.35) {
                const shakeAmp = (burstRatio - 0.35) * 18 * intensity;
                ctx.translate((Math.random() - 0.5) * shakeAmp, (Math.random() - 0.5) * shakeAmp);
            }

            // 1. 繪製底層影像（攝影機 / 上傳照片 / 賽博虛擬模特攝影棚）
            this._drawBaseScene(ctx, W, H, t, primaryHero, state);

            // 將所有玩家骨架關鍵點轉為像素座標，並判斷每位玩家是否剛好比出「該角色的指定必殺姿勢」
            const pxPlayers = players.map((p, idx) => {
                const hero = getHeroById(playerHeroes[idx] || primaryHero.id);
                const triggers = hero.triggerPoses || [];
                const matchedPose = triggers.includes(p.poseId);
                return {
                    player: p,
                    hero,
                    px: this._toPixelPose(p, W, H),
                    isSpecialActive: matchedPose || burstRatio > 0.15
                };
            });
            const anySpecialTriggered = pxPlayers.some((item) => item.isSpecialActive);

            // 2. 僅在「有人比出指定姿勢觸發必殺特效」或大爆發時才展開漫畫集中線，平時自由擺拍保持乾淨清爽！
            if (state.showSpeedlines && (anySpecialTriggered || burstRatio > 0.05)) {
                this._drawSpeedLines(ctx, W, H, t, primaryHero, Math.max(0.32, burstRatio + 0.28) * intensity);
            }

            // 攝影機多人模式：若採分區感應則顯示淡淡的站位導引線
            if (state.mode === 'camera' && players.length > 1) {
                this._drawCameraSlotGuides(ctx, W, H, pxPlayers);
            }

            // 3. 後層變身特效（僅在比出指定姿勢觸發特效時綻放強力背後氣場／魔法陣，平時維持輕柔不雜亂）
            const groupDamp = players.length >= 8 ? 0.58 : (players.length >= 5 ? 0.74 : 1.0);
            if (state.showAura) {
                pxPlayers.forEach(({ player, hero, px, isSpecialActive }) => {
                    if (isSpecialActive || !this.is3DActive) {
                        this._drawHeroBackLayer(ctx, px, t, hero, player, intensity * groupDamp * (isSpecialActive ? 1.0 : 0.45), burstRatio);
                    }
                });
            }

            // 4. 若為虛擬模特模式，按後排到前排順序繪製 1~12 位霓虹模特人偶
            if (state.mode === 'demo') {
                pxPlayers.forEach(({ player, hero, px }) => {
                    this._drawDemoAvatar(ctx, px, t, hero, player);
                });
            }

            // 5. 顯示骨架感應線（可由工具列開關）
            if (state.showSkeleton) {
                pxPlayers.forEach(({ hero, px }) => {
                    this._drawSkeletonOverlay(ctx, px, hero);
                });
            }

            // 6. 前層英雄變身裝甲：優先以 Three.js WebGL 渲染真 3D PBR 立體開面裝甲並無縫合成至主畫布！
            const faceClearMode = state.faceClearMode !== false;
            if (this.is3DActive && this.hero3D) {
                this.hero3D.render(t, pxPlayers, {
                    faceClearMode,
                    fxIntensity: intensity
                });
                ctx.drawImage(this.hero3D.domElement, 0, 0, W, H);
            } else {
                // 離線無 Three.js 備援：回退至全露臉 2D 裝甲渲染
                pxPlayers.forEach(({ player, hero, px, isSpecialActive }) => {
                    const sizeScale = Math.max(0.42, Math.min(1.15, player.scaleHint || 1));
                    this._drawHeroFrontLayer(ctx, px, t, hero, player, intensity * sizeScale, isSpecialActive ? Math.max(0.4, burstRatio) : 0, faceClearMode);
                });
            }

            // 7. 姿勢教學舞臺「半透明霓虹虛線示範輪廓」（跟練模式開啟時顯示）
            if (state.practiceLesson) {
                this._drawPracticeGhostGuide(ctx, W, H, t, state.practiceLesson, players.length, state.practiceProgress || 0);
            }

            // 8. 玩家角色名牌（P1 鋼鐵人 / P2 美少女戰士...，可自由開關）
            if (state.showPlayerBadges && players.length > 1) {
                pxPlayers.forEach(({ player, hero, px }) => {
                    this._drawPlayerBadge(ctx, px, player, hero, player.slotIndex === state.editingSlot);
                });
            }

            // 9. 環境粒子：僅於觸發指定姿勢必殺特效或爆發期間飛舞，平時保持照片純淨清晰！
            if (state.showParticles && pxPlayers.length > 0) {
                const triggeredPlayers = pxPlayers.filter((x) => x.isSpecialActive);
                const pickPool = triggeredPlayers.length > 0 ? triggeredPlayers : pxPlayers;
                const sample = pickPool[Math.floor(nowMs / 180) % pickPool.length];
                this._updateAndDrawParticles(
                    ctx,
                    dtSec,
                    W,
                    H,
                    sample.hero,
                    sample.px,
                    triggeredPlayers.length > 0,
                    intensity,
                    triggeredPlayers.length > 0
                );
            }

            // 10. 變身瞬間衝擊環與閃光
            if (burstRatio > 0) {
                const burstOrigin = this.burstCenterPx || (pxPlayers[0] ? pxPlayers[0].px.chestCenter : { x: W * 0.5, y: H * 0.45 });
                this._drawBurstShockwave(ctx, burstOrigin, W, burstRatio, getHeroById(this.burstHeroId));
            }

            ctx.restore();

            // 11. 攝影棚相框主題（不隨震動偏移）
            this._drawPhotoFrame(ctx, W, H, t, primaryHero, state);

            // 12. 合影吉祥物貼紙（可開關與自由拖曳）
            if (state.showMascotPhoto && this.mascotLoaded) {
                this._drawPhotoMascot(ctx, W, H, t, primaryHero);
            } else {
                this.lastMascotBounds = null;
            }

            // 13. 可自由拖曳特效文字合影
            if (state.showFxText && state.fxText && state.fxText.trim().length > 0) {
                this._drawFxTextOverlay(ctx, W, H, t, primaryHero, state);
            } else {
                this.lastTextBounds = null;
            }

            // 14. 底部日期與系統浮水印（可開關）
            if (state.showTimestamp) {
                this._drawWatermark(ctx, W, H, primaryHero, players.length);
            }

            const triggeredItem = pxPlayers.find((item) => item.isSpecialActive);
            return {
                specialTriggered: Boolean(triggeredItem),
                specialHeroId: triggeredItem ? triggeredItem.hero.id : null,
                specialLabel: triggeredItem ? triggeredItem.hero.specialName : null,
                is3D: this.is3DActive
            };
        }

        _toPixelPose(poseData, W, H) {
            const p = (pt) => ({ x: pt.x * W, y: pt.y * H });
            const j = poseData.joints;
            return {
                joints: {
                    nose: p(j.nose),
                    leftShoulder: p(j.leftShoulder),
                    rightShoulder: p(j.rightShoulder),
                    leftElbow: p(j.leftElbow),
                    rightElbow: p(j.rightElbow),
                    leftWrist: p(j.leftWrist),
                    rightWrist: p(j.rightWrist),
                    leftHip: p(j.leftHip),
                    rightHip: p(j.rightHip)
                },
                headCenter: p(poseData.headCenter),
                headRadius: poseData.headRadius * W,
                headTilt: poseData.headTilt,
                leftEye: p(poseData.leftEye),
                rightEye: p(poseData.rightEye),
                shoulderMid: p(poseData.shoulderMid),
                chestCenter: p(poseData.chestCenter),
                waistCenter: p(poseData.waistCenter),
                hipMid: p(poseData.hipMid),
                torsoWidth: poseData.torsoWidth * W,
                torsoHeight: poseData.torsoHeight * H
            };
        }

        /**
         * 1. 底層影像（攝影機 / 照片 / 虛擬霓虹舞臺）
         */
        _drawBaseScene(ctx, W, H, t, hero, state) {
            ctx.save();
            // 套用色調濾鏡
            if (state.colorFilter === 'vivid') {
                ctx.filter = 'contrast(1.12) saturate(1.32)';
            } else if (state.colorFilter === 'cyber') {
                ctx.filter = 'contrast(1.15) saturate(1.25) hue-rotate(-14deg)';
            } else if (state.colorFilter === 'comic') {
                ctx.filter = 'contrast(1.35) saturate(1.42) brightness(1.04)';
            } else {
                ctx.filter = 'none';
            }

            if (state.mode === 'camera' && state.videoEl && state.videoEl.readyState >= 2) {
                this._drawMediaCover(ctx, state.videoEl, state.videoEl.videoWidth || W, state.videoEl.videoHeight || H, W, H, state.mirrored);
            } else if (state.mode === 'photo' && state.uploadedPhoto) {
                this._drawMediaCover(ctx, state.uploadedPhoto, state.uploadedPhoto.naturalWidth || W, state.uploadedPhoto.naturalHeight || H, W, H, false);
            } else {
                // 虛擬模特霓虹攝影棚背景
                const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 40, W * 0.5, H * 0.5, W * 0.72);
                bg.addColorStop(0, this._hexAlpha(hero.primary, 0.32));
                bg.addColorStop(0.55, '#0b1230');
                bg.addColorStop(1, '#040712');
                ctx.fillStyle = bg;
                ctx.fillRect(0, 0, W, H);

                // 動態舞臺聚光燈
                ctx.save();
                ctx.globalCompositeOperation = 'screen';
                for (let i = -1; i <= 1; i += 2) {
                    const sway = Math.sin(t * 0.9 + i) * 90;
                    const grad = ctx.createLinearGradient(W * 0.5 + i * 320, 0, W * 0.5 + sway, H);
                    grad.addColorStop(0, this._hexAlpha(i < 0 ? hero.primary : hero.secondary, 0.24));
                    grad.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(W * 0.5 + i * 340, 0);
                    ctx.lineTo(W * 0.5 + i * 260, 0);
                    ctx.lineTo(W * 0.5 + sway + 180, H);
                    ctx.lineTo(W * 0.5 + sway - 180, H);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();

                // 透視發光舞臺地板網格
                const horizonY = H * 0.74;
                ctx.strokeStyle = this._hexAlpha(hero.secondary, 0.25);
                ctx.lineWidth = 1.5;
                for (let i = 0; i <= 7; i++) {
                    const ratio = i / 7;
                    const y = horizonY + ratio * ratio * (H - horizonY);
                    ctx.beginPath();
                    ctx.moveTo(0, y);
                    ctx.lineTo(W, y);
                    ctx.stroke();
                }
                for (let i = -8; i <= 8; i++) {
                    ctx.beginPath();
                    ctx.moveTo(W * 0.5 + i * 62, horizonY);
                    ctx.lineTo(W * 0.5 + i * 210, H);
                    ctx.stroke();
                }

                // 舞臺中央發光能量召喚圓陣
                ctx.save();
                ctx.translate(W * 0.5, H * 0.85);
                ctx.scale(1, 0.28);
                ctx.rotate(t * 0.6);
                ctx.strokeStyle = this._hexAlpha(hero.secondary, 0.65);
                ctx.lineWidth = 4;
                ctx.shadowColor = hero.secondary;
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.arc(0, 0, 210, 0, Math.PI * 2);
                ctx.stroke();

                ctx.setLineDash([18, 12]);
                ctx.strokeStyle = this._hexAlpha(hero.primary, 0.8);
                ctx.beginPath();
                ctx.arc(0, 0, 162, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }
            ctx.restore();
        }

        _drawMediaCover(ctx, media, srcW, srcH, dstW, dstH, mirrored) {
            const srcAspect = srcW / Math.max(1, srcH);
            const dstAspect = dstW / dstH;
            let sx = 0, sy = 0, sw = srcW, sh = srcH;
            if (srcAspect > dstAspect) {
                sw = srcH * dstAspect;
                sx = (srcW - sw) * 0.5;
            } else {
                sh = srcW / dstAspect;
                sy = (srcH - sh) * 0.5;
            }

            ctx.save();
            if (mirrored) {
                ctx.translate(dstW, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(media, sx, sy, sw, sh, 0, 0, dstW, dstH);
            ctx.restore();
        }

        /**
         * 繪製虛擬模特霓虹人偶（無鏡頭時的主角；支援 1~12 人依比例自然縮放與雙排階梯立姿）
         */
        _drawDemoAvatar(ctx, px, t, hero, poseData) {
            const j = px.joints;
            const sc = Math.max(0.42, Math.min(1.0, poseData.scaleHint || 1));
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // 依軀幹比例計算雙腿落點（確保雙排 5~12 人時後排腿長自然不拉長）
            const legLen = Math.max(42, px.torsoHeight * 0.72);
            const leftFoot = { x: j.leftHip.x - px.torsoWidth * 0.22, y: Math.min(this.height * 0.93, j.leftHip.y + legLen) };
            const rightFoot = { x: j.rightHip.x + px.torsoWidth * 0.22, y: Math.min(this.height * 0.93, j.rightHip.y + legLen) };

            // 軀幹流線裝甲剪影
            const torsoGrad = ctx.createLinearGradient(px.shoulderMid.x, px.shoulderMid.y, px.hipMid.x, px.hipMid.y);
            torsoGrad.addColorStop(0, '#1e2c5c');
            torsoGrad.addColorStop(1, '#10183a');
            ctx.fillStyle = torsoGrad;
            ctx.strokeStyle = this._hexAlpha(hero.secondary, 0.82);
            ctx.lineWidth = Math.max(2, 3.5 * sc);
            ctx.shadowColor = hero.primary;
            ctx.shadowBlur = 14 * sc;

            ctx.beginPath();
            ctx.moveTo(j.leftShoulder.x, j.leftShoulder.y);
            ctx.lineTo(j.rightShoulder.x, j.rightShoulder.y);
            ctx.lineTo(j.rightHip.x, j.rightHip.y);
            ctx.lineTo(j.leftHip.x, j.leftHip.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 雙腿與雙臂管狀霓虹肢體
            const drawLimb = (a, b, c, thickness) => {
                ctx.strokeStyle = '#18244f';
                ctx.lineWidth = thickness + 5 * sc;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                if (c) ctx.lineTo(c.x, c.y);
                ctx.stroke();

                ctx.strokeStyle = this._hexAlpha(hero.secondary, 0.85);
                ctx.lineWidth = Math.max(2, thickness * 0.34);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                if (c) ctx.lineTo(c.x, c.y);
                ctx.stroke();
            };

            drawLimb(j.leftHip, leftFoot, null, Math.max(9, 22 * sc));
            drawLimb(j.rightHip, rightFoot, null, Math.max(9, 22 * sc));
            drawLimb(j.leftShoulder, j.leftElbow, j.leftWrist, Math.max(7, 18 * sc));
            drawLimb(j.rightShoulder, j.rightElbow, j.rightWrist, Math.max(7, 18 * sc));

            // 頭部發光人偶基底（繪製柔和明亮臉龐與親切微笑五官，凸顯全露臉開面裝甲的清晰臉部呈現）
            const r = px.headRadius;
            ctx.save();
            ctx.translate(px.headCenter.x, px.headCenter.y);
            ctx.rotate(px.headTilt);

            const headGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.24, r * 0.12, 0, 0, r * 1.05);
            headGrad.addColorStop(0, '#ffe7d1');
            headGrad.addColorStop(0.72, '#f5c7a3');
            headGrad.addColorStop(1, '#d19874');
            ctx.fillStyle = headGrad;
            ctx.strokeStyle = this._hexAlpha(hero.secondary, 0.85);
            ctx.lineWidth = 3;
            ctx.shadowColor = hero.secondary;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 臉部自然五官（微笑雙眼、眨眼動畫、腮紅與笑容）
            ctx.shadowBlur = 0;
            const blink = Math.sin(t * 1.7 + (poseData.slotIndex || 0) * 1.3) > 0.96;
            [-1, 1].forEach((dir) => {
                // 淡淡元氣腮紅
                ctx.fillStyle = 'rgba(255, 118, 150, 0.32)';
                ctx.beginPath();
                ctx.ellipse(dir * r * 0.44, r * 0.16, r * 0.16, r * 0.09, 0, 0, Math.PI * 2);
                ctx.fill();

                // 眉毛
                ctx.strokeStyle = '#3b2b27';
                ctx.lineWidth = Math.max(2, r * 0.065);
                ctx.beginPath();
                ctx.moveTo(dir * r * 0.18, -r * 0.28);
                ctx.quadraticCurveTo(dir * r * 0.34, -r * 0.36, dir * r * 0.48, -r * 0.27);
                ctx.stroke();

                // 眼睛
                if (blink) {
                    ctx.strokeStyle = '#1e1b24';
                    ctx.lineWidth = Math.max(2, r * 0.07);
                    ctx.beginPath();
                    ctx.moveTo(dir * r * 0.2, -r * 0.08);
                    ctx.quadraticCurveTo(dir * r * 0.34, -r * 0.16, dir * r * 0.46, -r * 0.08);
                    ctx.stroke();
                } else {
                    ctx.fillStyle = '#181826';
                    ctx.beginPath();
                    ctx.ellipse(dir * r * 0.33, -r * 0.08, r * 0.105, r * 0.125, 0, 0, Math.PI * 2);
                    ctx.fill();
                    // 眼睛高光
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(dir * r * 0.33 - r * 0.03, -r * 0.12, r * 0.04, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            // 自信微笑嘴角
            ctx.strokeStyle = '#8c3b3b';
            ctx.lineWidth = Math.max(2.2, r * 0.07);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, r * 0.16, r * 0.24, 0.16 * Math.PI, 0.84 * Math.PI);
            ctx.stroke();
            ctx.restore();

            // 可愛發光手掌關節點（依人數縮放，提示使用者可拖曳雙手！）
            [j.leftWrist, j.rightWrist].forEach((wPt) => {
                const pulse = (1 + Math.sin(t * 6) * 0.14) * sc;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = hero.secondary;
                ctx.shadowBlur = 12 * sc;
                ctx.beginPath();
                ctx.arc(wPt.x, wPt.y, Math.max(5, 11 * pulse), 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = hero.primary;
                ctx.lineWidth = Math.max(1.5, 2.4 * sc);
                ctx.beginPath();
                ctx.arc(wPt.x, wPt.y, Math.max(8, 17 * pulse), 0, Math.PI * 2);
                ctx.stroke();
            });

            ctx.restore();
        }

        /**
         * 2. 後層特效（披風、全身氣場、背後魔法陣）
         */
        _drawHeroBackLayer(ctx, px, t, hero, poseData, intensity, burstRatio) {
            const activeBoost = poseData.poseId !== 'idle' ? 1.35 : 0.85;
            const power = intensity * (activeBoost + burstRatio * 0.8);

            ctx.save();
            // 通用英雄氣場光暈
            const auraR = px.torsoWidth * (1.45 + Math.sin(t * 5) * 0.12) * Math.min(1.5, power);
            const aura = ctx.createRadialGradient(px.chestCenter.x, px.chestCenter.y, px.torsoWidth * 0.15, px.chestCenter.x, px.chestCenter.y, auraR);
            aura.addColorStop(0, this._hexAlpha(hero.primary, 0.36));
            aura.addColorStop(0.55, this._hexAlpha(hero.secondary, 0.18));
            aura.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(px.chestCenter.x, px.chestCenter.y, auraR, 0, Math.PI * 2);
            ctx.fill();

            // 角色專屬後層視覺
            if (hero.id === 'superman') {
                // 動態飄揚超人紅披風
                const ls = px.joints.leftShoulder;
                const rs = px.joints.rightShoulder;
                const wave1 = Math.sin(t * 7.5) * 24 * power;
                const wave2 = Math.cos(t * 6.2) * 28 * power;
                const capeLen = px.torsoHeight * 1.48;
                const spread = px.torsoWidth * (poseData.poseId !== 'idle' ? 1.25 : 0.92);

                const capeGrad = ctx.createLinearGradient(px.shoulderMid.x, ls.y, px.shoulderMid.x, ls.y + capeLen);
                capeGrad.addColorStop(0, '#c8102e');
                capeGrad.addColorStop(0.6, '#ff1f3d');
                capeGrad.addColorStop(1, '#7a0518');

                ctx.fillStyle = capeGrad;
                ctx.shadowColor = 'rgba(255, 31, 61, 0.55)';
                ctx.shadowBlur = 22;
                ctx.beginPath();
                ctx.moveTo(ls.x, ls.y);
                ctx.lineTo(rs.x, rs.y);
                ctx.quadraticCurveTo(rs.x + spread * 0.55 + wave1, rs.y + capeLen * 0.55, rs.x + spread * 0.72 + wave2, rs.y + capeLen);
                ctx.quadraticCurveTo(px.shoulderMid.x, rs.y + capeLen - 26 + wave1 * 0.5, ls.x - spread * 0.72 + wave1, ls.y + capeLen);
                ctx.quadraticCurveTo(ls.x - spread * 0.55 + wave2, ls.y + capeLen * 0.55, ls.x, ls.y);
                ctx.closePath();
                ctx.fill();
            } else if (hero.id === 'sailormoon') {
                // 背後旋轉粉金月光魔法陣
                ctx.save();
                ctx.translate(px.chestCenter.x, px.chestCenter.y);
                ctx.rotate(t * 0.9);
                const r = px.torsoWidth * 1.25 * Math.min(1.4, power);
                ctx.strokeStyle = this._hexAlpha('#ffe066', 0.78);
                ctx.lineWidth = 3.5;
                ctx.shadowColor = '#ff4fa3';
                ctx.shadowBlur = 20;
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
                ctx.stroke();

                // 六芒星光幾何
                for (let k = 0; k < 2; k++) {
                    ctx.beginPath();
                    for (let i = 0; i < 3; i++) {
                        const a = (i * 2 * Math.PI) / 3 + (k * Math.PI) / 3;
                        const x = Math.cos(a) * r * 0.84;
                        const y = Math.sin(a) * r * 0.84;
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.closePath();
                    ctx.stroke();
                }
                ctx.restore();
            } else if (hero.id === 'saiyan') {
                // 熊熊向上燃燒的黃金火焰氣場
                ctx.save();
                ctx.globalCompositeOperation = 'screen';
                const cx = px.chestCenter.x;
                const cy = px.chestCenter.y + px.torsoHeight * 0.15;
                for (let i = 0; i < 14; i++) {
                    const angle = -Math.PI + (i / 13) * Math.PI;
                    const flicker = 0.82 + Math.sin(t * 18 + i * 1.7) * 0.25;
                    const rx = Math.cos(angle) * px.torsoWidth * 0.95;
                    const flameH = px.torsoHeight * (1.25 + (i % 3) * 0.35) * flicker * Math.min(1.4, power);
                    const grad = ctx.createLinearGradient(cx + rx, cy + 70, cx + rx, cy - flameH);
                    grad.addColorStop(0, 'rgba(255, 190, 11, 0.55)');
                    grad.addColorStop(0.55, 'rgba(255, 238, 120, 0.32)');
                    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(cx + rx - 32, cy + 75);
                    ctx.quadraticCurveTo(cx + rx + Math.sin(t * 12 + i) * 20, cy - flameH * 0.4, cx + rx, cy - flameH);
                    ctx.quadraticCurveTo(cx + rx - Math.sin(t * 12 + i) * 20, cy - flameH * 0.4, cx + rx + 32, cy + 75);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            } else if (hero.id === 'chilltiger') {
                // 彩虹派對音波環
                ctx.save();
                ctx.translate(px.chestCenter.x, px.chestCenter.y);
                const bars = 32;
                const baseR = px.torsoWidth * 1.02;
                for (let i = 0; i < bars; i++) {
                    const a = (i / bars) * Math.PI * 2 + t * 0.7;
                    const amp = (14 + Math.abs(Math.sin(t * 8 + i * 0.7)) * 38) * Math.min(1.4, power);
                    ctx.strokeStyle = `hsl(${(i * 12 + t * 140) % 360}, 95%, 60%)`;
                    ctx.lineWidth = 5;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(a) * baseR, Math.sin(a) * baseR);
                    ctx.lineTo(Math.cos(a) * (baseR + amp), Math.sin(a) * (baseR + amp));
                    ctx.stroke();
                }
                ctx.restore();
            }

            ctx.restore();
        }

        /**
         * 5. 前層專屬八大英雄裝甲、頭飾、胸口核心與手部大招特效（支援全露臉開面模式！）
         */
        _drawHeroFrontLayer(ctx, px, t, hero, poseData, intensity, burstRatio, faceClearMode = true) {
            const isActive = poseData.poseId !== 'idle' || burstRatio > 0.1;
            switch (hero.id) {
                case 'ironman':
                    this._drawIronManFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'superman':
                    this._drawSupermanFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'kong':
                    this._drawKongFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'sailormoon':
                    this._drawSailorMoonFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'saiyan':
                    this._drawSaiyanFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'ninja':
                    this._drawNinjaFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'rider':
                    this._drawRiderFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
                case 'chilltiger':
                default:
                    this._drawChillTigerFX(ctx, px, t, poseData, intensity, isActive, faceClearMode);
                    break;
            }
        }

        /* ---------------- (1) 鋼鐵人（預設開面甲露臉裝甲 + 雙肩裝甲 + 方舟反應爐 + 雙掌衝擊炮） ---------------- */
        _drawIronManFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, chestCenter: cc, joints: j } = px;

            // A. 頭部裝甲：露臉模式為電影經典「掀開面甲外框 + 臉側 HUD」；關閉露臉則為全覆面罩
            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);

            const maskGrad = ctx.createLinearGradient(-r, -r, r, r);
            maskGrad.addColorStop(0, '#c8102e');
            maskGrad.addColorStop(0.5, '#ff2e2e');
            maskGrad.addColorStop(1, '#850a1d');

            const goldGrad = ctx.createLinearGradient(0, -r * 1.4, 0, r * 0.9);
            goldGrad.addColorStop(0, '#ffe47a');
            goldGrad.addColorStop(0.5, '#ffb703');
            goldGrad.addColorStop(1, '#d97706');

            if (faceClearMode) {
                // 【全露臉模式】紅金開面頭盔外框：只包覆頭頂上方、左右雙耳與下巴外緣，整張臉 100% 清晰露出！
                ctx.shadowColor = 'rgba(255, 59, 48, 0.52)';
                ctx.shadowBlur = 14;

                // 上掀的金色額頭前蓋（置於髮際線上方）
                ctx.fillStyle = goldGrad;
                ctx.strokeStyle = '#c8102e';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-r * 0.72, -r * 0.88);
                ctx.lineTo(-r * 0.46, -r * 1.46);
                ctx.lineTo(r * 0.46, -r * 1.46);
                ctx.lineTo(r * 0.72, -r * 0.88);
                ctx.quadraticCurveTo(0, -r * 1.02, -r * 0.72, -r * 0.88);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // 左右紅金護耳與下顎機械護腮外框（臉中完全簍空）
                ctx.fillStyle = maskGrad;
                ctx.strokeStyle = '#ffd000';
                ctx.lineWidth = 2.6;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.moveTo(dir * r * 0.78, -r * 0.86);
                    ctx.quadraticCurveTo(dir * r * 1.24, -r * 0.48, dir * r * 1.18, r * 0.25);
                    ctx.lineTo(dir * r * 0.86, r * 0.94);
                    ctx.lineTo(dir * r * 0.58, r * 0.86);
                    ctx.lineTo(dir * r * 0.94, r * 0.2);
                    ctx.quadraticCurveTo(dir * r * 1.0, -r * 0.4, dir * r * 0.68, -r * 0.76);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();

                    // 護耳青光指示燈
                    ctx.fillStyle = '#00f0ff';
                    ctx.shadowColor = '#00f0ff';
                    ctx.shadowBlur = 12;
                    ctx.fillRect(dir > 0 ? r * 1.02 : -r * 1.1, -r * 0.12, r * 0.08, r * 0.26);
                    ctx.fillStyle = maskGrad;
                    ctx.shadowColor = 'rgba(255, 59, 48, 0.52)';
                });

                // 頭周半透明全息 J.A.R.V.I.S. 雙弧掃描儀（絕不壓五官）
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#00f0ff';
                ctx.strokeStyle = 'rgba(0, 240, 255, 0.72)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.48, -0.45 + Math.sin(t * 2) * 0.12, 0.45 + Math.sin(t * 2) * 0.12);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.48, Math.PI - 0.45 - Math.sin(t * 2) * 0.12, Math.PI + 0.45 - Math.sin(t * 2) * 0.12);
                ctx.stroke();
            } else {
                // 【經典全覆面罩模式】
                ctx.fillStyle = maskGrad;
                ctx.strokeStyle = '#ffd000';
                ctx.lineWidth = 3;
                ctx.shadowColor = 'rgba(255, 59, 48, 0.55)';
                ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.moveTo(0, -r * 1.15);
                ctx.quadraticCurveTo(r * 1.02, -r * 0.98, r * 0.92, -r * 0.05);
                ctx.lineTo(r * 0.66, r * 0.85);
                ctx.lineTo(0, r * 1.08);
                ctx.lineTo(-r * 0.66, r * 0.85);
                ctx.lineTo(-r * 0.92, -r * 0.05);
                ctx.quadraticCurveTo(-r * 1.02, -r * 0.98, 0, -r * 1.15);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = goldGrad;
                ctx.beginPath();
                ctx.moveTo(-r * 0.45, -r * 0.82);
                ctx.lineTo(r * 0.45, -r * 0.82);
                ctx.lineTo(r * 0.68, -r * 0.15);
                ctx.lineTo(r * 0.48, r * 0.72);
                ctx.lineTo(0, r * 0.9);
                ctx.lineTo(-r * 0.48, r * 0.72);
                ctx.lineTo(-r * 0.68, -r * 0.15);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = '#e0ffff';
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 20;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.moveTo(dir * r * 0.14, -r * 0.1);
                    ctx.lineTo(dir * r * 0.56, -r * 0.22);
                    ctx.lineTo(dir * r * 0.5, r * 0.02);
                    ctx.lineTo(dir * r * 0.16, r * 0.02);
                    ctx.closePath();
                    ctx.fill();
                });

                ctx.rotate(t * 1.4);
                ctx.strokeStyle = 'rgba(0, 240, 255, 0.78)';
                ctx.lineWidth = 2;
                ctx.setLineDash([14, 10]);
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
            }
            ctx.restore();

            // 雙肩紅金立體戰甲墊（大幅強化戰甲辨識度又不擋臉）
            [j.leftShoulder, j.rightShoulder].forEach((sh, idx) => {
                ctx.save();
                ctx.translate(sh.x, sh.y);
                ctx.rotate(idx === 0 ? -0.28 : 0.28);
                ctx.fillStyle = '#c8102e';
                ctx.strokeStyle = '#ffd000';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.ellipse(0, 0, px.torsoWidth * 0.22, px.torsoWidth * 0.13, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            });

            // B. 胸前發光方舟反應爐（Arc Reactor）
            const coreR = px.torsoWidth * 0.24;
            ctx.save();
            ctx.translate(cc.x, cc.y);
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = isActive ? 34 : 20;

            const reactorGrad = ctx.createRadialGradient(0, 0, coreR * 0.1, 0, 0, coreR * 1.35);
            reactorGrad.addColorStop(0, '#ffffff');
            reactorGrad.addColorStop(0.42, '#6df7ff');
            reactorGrad.addColorStop(0.78, '#009dff');
            reactorGrad.addColorStop(1, 'rgba(0, 157, 255, 0)');
            ctx.fillStyle = reactorGrad;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 1.35, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#d9fcff';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 0.85, 0, Math.PI * 2);
            ctx.stroke();

            ctx.rotate(t * (isActive ? 3.5 : 1.2));
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2;
                ctx.strokeStyle = '#092440';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * coreR * 0.45, Math.sin(a) * coreR * 0.45);
                ctx.lineTo(Math.cos(a) * coreR * 0.9, Math.sin(a) * coreR * 0.9);
                ctx.stroke();
            }
            ctx.restore();

            // C. 雙手掌心聚能衝擊炮（Repulsor Beam）
            [j.leftWrist, j.rightWrist].forEach((wrist, idx) => {
                const pulse = (isActive ? 1.35 : 0.85) + Math.sin(t * 14 + idx) * 0.14;
                const orbR = 26 * pulse * intensity;
                ctx.save();
                ctx.translate(wrist.x, wrist.y);
                ctx.globalCompositeOperation = 'screen';

                const rep = ctx.createRadialGradient(0, 0, 2, 0, 0, orbR * 2.1);
                rep.addColorStop(0, '#ffffff');
                rep.addColorStop(0.35, '#5cf5ff');
                rep.addColorStop(0.7, 'rgba(0, 140, 255, 0.45)');
                rep.addColorStop(1, 'rgba(0, 140, 255, 0)');
                ctx.fillStyle = rep;
                ctx.beginPath();
                ctx.arc(0, 0, orbR * 2.1, 0, Math.PI * 2);
                ctx.fill();

                if (isActive) {
                    const elbow = idx === 0 ? j.leftElbow : j.rightElbow;
                    const angle = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x);
                    ctx.rotate(angle);
                    const beamLen = 260 * intensity;
                    const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
                    beamGrad.addColorStop(0, '#ffffff');
                    beamGrad.addColorStop(0.4, '#00f0ff');
                    beamGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
                    ctx.fillStyle = beamGrad;
                    ctx.beginPath();
                    ctx.moveTo(0, -10);
                    ctx.lineTo(beamLen, -26);
                    ctx.lineTo(beamLen, 26);
                    ctx.lineTo(0, 10);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            });
        }

        /* ---------------- (2) 超人（100% 露臉 + 額頭捲瀏海 + 紅披風 + 鑽石 S + 眼外側熱視線） ---------------- */
        _drawSupermanFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, chestCenter: cc, leftEye, rightEye, torsoWidth: tw, joints: j } = px;

            // 額頭上緣經典俏皮 S 彎瀏海（不壓眉眼）
            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);
            ctx.strokeStyle = '#141926';
            ctx.lineWidth = Math.max(4, r * 0.13);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(r * 0.08, -r * 1.05);
            ctx.bezierCurveTo(-r * 0.25, -r * 0.92, r * 0.24, -r * 0.68, -r * 0.05, -r * 0.58);
            ctx.stroke();
            ctx.restore();

            // A. 胸前經典鑽石 S 英雄徽章
            const s = tw * 0.34;
            ctx.save();
            ctx.translate(cc.x, cc.y);
            ctx.shadowColor = '#ffd60a';
            ctx.shadowBlur = isActive ? 30 : 16;

            ctx.beginPath();
            ctx.moveTo(-s * 0.72, -s * 0.56);
            ctx.lineTo(s * 0.72, -s * 0.56);
            ctx.lineTo(s * 0.98, -s * 0.08);
            ctx.lineTo(0, s * 0.88);
            ctx.lineTo(-s * 0.98, -s * 0.08);
            ctx.closePath();
            ctx.fillStyle = '#ffd60a';
            ctx.fill();
            ctx.lineWidth = Math.max(4, s * 0.14);
            ctx.strokeStyle = '#e01e2b';
            ctx.stroke();

            ctx.fillStyle = '#e01e2b';
            ctx.font = `900 ${Math.round(s * 1.15)}px Orbitron, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('S', 0, s * 0.06);
            ctx.restore();

            // B. 熱視線：露臉模式由眼角外側向外斜射，避免遮擋瞳孔與表情
            if (isActive) {
                ctx.save();
                ctx.globalCompositeOperation = 'screen';
                [leftEye, rightEye].forEach((eye, idx) => {
                    const dir = idx === 0 ? -1 : 1;
                    const startX = faceClearMode ? eye.x + dir * r * 0.28 : eye.x;
                    const startY = eye.y;
                    const targetX = startX + dir * (faceClearMode ? 240 : 150) + Math.sin(t * 25) * 12;
                    const targetY = startY + (faceClearMode ? 220 : 380);

                    const grad = ctx.createLinearGradient(startX, startY, targetX, targetY);
                    grad.addColorStop(0, faceClearMode ? 'rgba(255, 210, 120, 0.85)' : '#ffffff');
                    grad.addColorStop(0.25, '#ff3b30');
                    grad.addColorStop(1, 'rgba(255, 0, 0, 0)');

                    ctx.strokeStyle = grad;
                    ctx.lineWidth = (faceClearMode ? 10 : 14) * intensity;
                    ctx.shadowColor = '#ff1e00';
                    ctx.shadowBlur = 22;
                    ctx.beginPath();
                    ctx.moveTo(startX, startY);
                    ctx.lineTo(targetX, targetY);
                    ctx.stroke();

                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(startX, startY);
                    ctx.lineTo(targetX, targetY);
                    ctx.stroke();
                });
                ctx.restore();
            }

            // C. 高舉手起飛超音速白色氣錐環
            if (poseData.poseId === 'hands_up' || poseData.poseId === 'sky_point') {
                const topHand = j.rightWrist.y < j.leftWrist.y ? j.rightWrist : j.leftWrist;
                ctx.save();
                ctx.translate(topHand.x, topHand.y);
                for (let k = 0; k < 2; k++) {
                    const phase = (t * 2.2 + k * 0.5) % 1;
                    ctx.strokeStyle = `rgba(210, 240, 255, ${(1 - phase) * 0.85})`;
                    ctx.lineWidth = 5 * (1 - phase) + 1;
                    ctx.beginPath();
                    ctx.ellipse(0, phase * 95, 36 + phase * 115, 14 + phase * 30, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.restore();
            }
        }

        /* ---------------- (3) 金剛（全露臉巨獸耳鬃王冠 + 熔岩肩甲 + 雙手狂暴鐵拳 + 捶胸震波） ---------------- */
        _drawKongFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, chestCenter: cc, joints: j } = px;

            // A. 頭頂巨獸鬃毛、兩側毛絨獸耳（臉中完全乾淨露臉！）
            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);

            [-1, 1].forEach((dir) => {
                ctx.fillStyle = '#4a2c18';
                ctx.strokeStyle = '#ff9f1c';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(dir * r * 1.12, -r * 0.1, r * 0.34, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });

            // 頭頂狂野巨獸尖鬃（拉高至髮際線以上，不蓋額頭眼眉）
            ctx.fillStyle = '#3b2110';
            ctx.strokeStyle = '#ff7b00';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-r * 0.94, -r * 0.62);
            ctx.lineTo(-r * 0.68, -r * 1.32);
            ctx.lineTo(-r * 0.28, -r * 1.04);
            ctx.lineTo(0, -r * 1.52);
            ctx.lineTo(r * 0.28, -r * 1.04);
            ctx.lineTo(r * 0.68, -r * 1.32);
            ctx.lineTo(r * 0.94, -r * 0.62);
            ctx.quadraticCurveTo(0, -r * 0.92, -r * 0.94, -r * 0.62);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 僅非露臉模式繪製覆眼怒光；露臉模式改為臉旁橘金霸氣能量紋
            if (!faceClearMode) {
                ctx.fillStyle = '#ffbe0b';
                ctx.shadowColor = '#ff5400';
                ctx.shadowBlur = 18;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.moveTo(dir * r * 0.12, -r * 0.08);
                    ctx.lineTo(dir * r * 0.56, -r * 0.26);
                    ctx.lineTo(dir * r * 0.48, r * 0.02);
                    ctx.closePath();
                    ctx.fill();
                });
            }
            ctx.restore();

            // B. 雙手超大狂暴金剛能量鐵拳
            [j.leftWrist, j.rightWrist].forEach((wPt, idx) => {
                const fScale = (isActive ? 1.3 : 1.0) * intensity;
                const fr = 38 * fScale;
                ctx.save();
                ctx.translate(wPt.x, wPt.y);
                ctx.rotate((idx === 0 ? -0.2 : 0.2) + Math.sin(t * 16) * (isActive ? 0.12 : 0.02));
                ctx.shadowColor = '#ff7b00';
                ctx.shadowBlur = 24;

                const fg = ctx.createRadialGradient(-8, -8, 6, 0, 0, fr);
                fg.addColorStop(0, '#ffbe0b');
                fg.addColorStop(0.55, '#d95d16');
                fg.addColorStop(1, '#4a1d08');
                ctx.fillStyle = fg;
                ctx.strokeStyle = '#ffe066';
                ctx.lineWidth = 3.5;

                ctx.beginPath();
                ctx.roundRect(-fr * 0.9, -fr * 0.78, fr * 1.8, fr * 1.56, fr * 0.45);
                ctx.fill();
                ctx.stroke();

                ctx.strokeStyle = '#3a1404';
                ctx.lineWidth = 3;
                for (let k = -1; k <= 1; k++) {
                    ctx.beginPath();
                    ctx.moveTo(k * fr * 0.36, -fr * 0.72);
                    ctx.lineTo(k * fr * 0.36, fr * 0.08);
                    ctx.stroke();
                }
                ctx.restore();
            });

            // C. 捶胸震波環
            if (isActive) {
                ctx.save();
                ctx.translate(cc.x, cc.y);
                for (let i = 0; i < 3; i++) {
                    const p = (t * 1.8 + i * 0.33) % 1;
                    ctx.strokeStyle = `rgba(255, 162, 0, ${(1 - p) * 0.85})`;
                    ctx.lineWidth = 8 * (1 - p) + 1.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, 35 + p * 250 * intensity, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.restore();
            }
        }

        /* ---------------- (4) 美少女戰士（高髮際月冠 + 外側金色雙馬尾 + 蝴蝶結 + 月光星杖，完全露臉） ---------------- */
        _drawSailorMoonFX(ctx, px, t, poseData, intensity, isActive) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, chestCenter: cc, torsoWidth: tw, joints: j } = px;

            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);

            // 左右金色雙丸子與飄逸光帶馬尾（自然垂落於臉頰外側）
            [-1, 1].forEach((dir) => {
                const wave = Math.sin(t * 5 + dir) * 16;
                ctx.strokeStyle = '#ffe066';
                ctx.lineWidth = r * 0.3;
                ctx.lineCap = 'round';
                ctx.shadowColor = '#ffbe0b';
                ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.moveTo(dir * r * 1.02, -r * 0.72);
                ctx.quadraticCurveTo(dir * r * 1.66 + wave, r * 0.25, dir * r * 1.4 - wave, r * 1.62);
                ctx.stroke();

                ctx.fillStyle = '#ffd60a';
                ctx.strokeStyle = '#ff4fa3';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(dir * r * 1.0, -r * 0.78, r * 0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });

            // 高髮際線金色 Tiara 月冠（不擋眉毛眼睛）
            ctx.fillStyle = '#ffe066';
            ctx.strokeStyle = '#ff9f1c';
            ctx.lineWidth = 2.4;
            ctx.shadowColor = '#ffe066';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(-r * 0.68, -r * 0.74);
            ctx.lineTo(0, -r * 1.12);
            ctx.lineTo(r * 0.68, -r * 0.74);
            ctx.lineTo(0, -r * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ff1e6e';
            ctx.beginPath();
            ctx.ellipse(0, -r * 0.82, r * 0.11, r * 0.16, 0, 0, Math.PI * 2);
            ctx.fill();

            // 頭頂漂浮發光彎月
            this._drawCrescentMoon(ctx, 0, -r * 1.46 + Math.sin(t * 4) * 5, r * 0.32, '#ffe066');
            ctx.restore();

            // B. 胸口水手服大紅蝴蝶結與銀水晶胸針
            const bowW = tw * 0.42;
            ctx.save();
            ctx.translate(cc.x, cc.y);
            ctx.fillStyle = '#ff2e7a';
            ctx.strokeStyle = '#ffe066';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#ff4fa3';
            ctx.shadowBlur = 20;

            [-1, 1].forEach((dir) => {
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(dir * bowW, -bowW * 0.48);
                ctx.lineTo(dir * bowW * 0.86, bowW * 0.45);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            });

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, bowW * 0.24, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // C. 全身環繞旋轉粉彩變身緞帶
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            for (let s = 0; s < 2; s++) {
                ctx.strokeStyle = s === 0 ? 'rgba(255, 79, 163, 0.8)' : 'rgba(255, 224, 102, 0.76)';
                ctx.lineWidth = isActive ? 9 : 5.5;
                ctx.shadowColor = s === 0 ? '#ff4fa3' : '#ffe066';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                for (let step = 0; step <= 28; step++) {
                    const ratio = step / 28;
                    const y = px.headCenter.y + r * 0.65 + ratio * (px.torsoHeight * 1.85);
                    const rx = tw * (0.98 + Math.sin(ratio * Math.PI) * 0.35);
                    const x = cc.x + Math.sin(ratio * Math.PI * 3.5 + t * 5 + s * Math.PI) * rx;
                    if (step === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            ctx.restore();

            // D. 高舉手握持發光月光魔法星杖
            const wandHand = j.rightWrist.y <= j.leftWrist.y ? j.rightWrist : j.leftWrist;
            ctx.save();
            ctx.translate(wandHand.x, wandHand.y);
            ctx.rotate(Math.sin(t * 4) * 0.16);
            ctx.strokeStyle = '#ff66b2';
            ctx.lineWidth = 10;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#ffe066';
            ctx.shadowBlur = 20;
            ctx.beginPath();
            ctx.moveTo(0, 26);
            ctx.lineTo(0, -106 * intensity);
            ctx.stroke();

            this._drawCrescentMoon(ctx, 0, -120 * intensity, 26 * intensity, '#ffe066');
            this._drawFourPointStar(ctx, 0, -120 * intensity, (isActive ? 20 : 12) * (1 + Math.sin(t * 10) * 0.25), '#ffffff');
            ctx.restore();
        }

        /* ---------------- (5) 超級賽亞人（全露臉高衝天金髮 + 黃金爆氣閃電 + 雙掌龜派氣功球） ---------------- */
        _drawSaiyanFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, joints: j, chestCenter: cc } = px;

            // A. 衝天黃金賽亞人立體尖刺頭髮（起點抬高至高髮際線以上，臉龐完全清楚！）
            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);
            ctx.shadowColor = '#ffbe0b';
            ctx.shadowBlur = 26;

            const hairGrad = ctx.createLinearGradient(0, -r * 2.6, 0, -r * 0.55);
            hairGrad.addColorStop(0, '#fff7ad');
            hairGrad.addColorStop(0.5, '#ffd60a');
            hairGrad.addColorStop(1, '#ff9e00');
            ctx.fillStyle = hairGrad;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;

            const spikes = [
                [-1.12, -0.58, -1.48, -1.35, -0.75, -0.92],
                [-0.86, -0.78, -1.08, -2.08, -0.35, -1.08],
                [-0.4, -0.92, -0.32, -2.55, 0.12, -1.08],
                [0.05, -0.98, 0.44, -2.48, 0.56, -0.92],
                [0.45, -0.84, 1.15, -1.98, 0.88, -0.72],
                [0.74, -0.64, 1.5, -1.25, 1.06, -0.52]
            ];
            spikes.forEach((sp, i) => {
                const sway = Math.sin(t * 14 + i) * 5;
                ctx.beginPath();
                ctx.moveTo(sp[0] * r, sp[1] * r);
                ctx.lineTo(sp[2] * r + sway, sp[3] * r);
                ctx.lineTo(sp[4] * r, sp[5] * r);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            });

            if (!faceClearMode) {
                ctx.fillStyle = '#00f5d4';
                ctx.shadowColor = '#00f5d4';
                ctx.shadowBlur = 16;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.ellipse(dir * r * 0.34, -r * 0.12, r * 0.14, r * 0.07, dir * -0.2, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
            ctx.restore();

            // B. 全身隨機高壓藍白閃電弧
            const boltCount = isActive ? 7 : 3;
            for (let b = 0; b < boltCount; b++) {
                const a1 = Math.random() * Math.PI * 2;
                const a2 = a1 + (Math.random() - 0.5) * 1.4;
                const rad = px.torsoWidth * (0.75 + Math.random() * 0.85);
                this._drawLightningBolt(
                    ctx,
                    cc.x + Math.cos(a1) * rad * 0.7,
                    cc.y + Math.sin(a1) * rad,
                    cc.x + Math.cos(a2) * rad * 1.2,
                    cc.y + Math.sin(a2) * rad * 1.2,
                    '#00f0ff'
                );
            }

            // C. 雙掌集氣終極能量氣功球（Kamehameha）
            const handMid = {
                x: (j.leftWrist.x + j.rightWrist.x) * 0.5,
                y: (j.leftWrist.y + j.rightWrist.y) * 0.5
            };
            const handGap = Math.hypot(j.leftWrist.x - j.rightWrist.x, j.leftWrist.y - j.rightWrist.y);
            if (handGap < px.torsoWidth * 1.35 || poseData.poseId === 'kame_charge' || poseData.poseId === 'cross_chest') {
                const orbR = (56 + Math.sin(t * 24) * 10) * intensity;
                ctx.save();
                ctx.translate(handMid.x, handMid.y);
                ctx.globalCompositeOperation = 'screen';

                const kg = ctx.createRadialGradient(0, 0, 5, 0, 0, orbR * 2.1);
                kg.addColorStop(0, '#ffffff');
                kg.addColorStop(0.32, '#80f9ff');
                kg.addColorStop(0.65, 'rgba(0, 140, 255, 0.75)');
                kg.addColorStop(1, 'rgba(0, 100, 255, 0)');
                ctx.fillStyle = kg;
                ctx.beginPath();
                ctx.arc(0, 0, orbR * 2.1, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                for (let k = 0; k < 8; k++) {
                    const a = (k / 8) * Math.PI * 2 + t * 5;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(a) * orbR * 0.5, Math.sin(a) * orbR * 0.5);
                    ctx.lineTo(Math.cos(a) * orbR * 1.75, Math.sin(a) * orbR * 1.75);
                    ctx.stroke();
                }
                ctx.restore();
            }
        }

        /* ---------------- (6) 疾風忍者（高髮際金屬護額 + 飄揚頭帶 + 臉側幻術光弧 + 螺旋能量丸，完全露臉） ---------------- */
        _drawNinjaFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, joints: j } = px;

            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);

            // 飄動頭帶尾端
            const tailWave = Math.sin(t * 9) * 18;
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = r * 0.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(r * 0.88, -r * 0.74);
            ctx.quadraticCurveTo(r * 1.54, -r * 0.68 + tailWave, r * 2.08, -r * 0.36 - tailWave);
            ctx.stroke();

            // 高髮際線護額布帶（位於額頭高處不擋眉眼）
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.roundRect(-r * 0.94, -r * 0.94, r * 1.88, r * 0.32, 8);
            ctx.fill();

            const metal = ctx.createLinearGradient(-r * 0.5, -r * 0.92, r * 0.5, -r * 0.64);
            metal.addColorStop(0, '#94a3b8');
            metal.addColorStop(0.5, '#f8fafc');
            metal.addColorStop(1, '#64748b');
            ctx.fillStyle = metal;
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-r * 0.5, -r * 0.92, r * 1.0, r * 0.28, 6);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = '#ff4757';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, -r * 0.78, r * 0.09, 0, Math.PI * 1.8);
            ctx.stroke();

            if (faceClearMode) {
                // 臉側外圍紫紅查克拉符文光弧（不遮真實眼睛！）
                ctx.strokeStyle = 'rgba(255, 46, 99, 0.65)';
                ctx.lineWidth = 2.5;
                ctx.shadowColor = '#a855f7';
                ctx.shadowBlur = 12;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.arc(0, 0, r * 1.24, dir > 0 ? -0.35 : Math.PI - 0.35, dir > 0 ? 0.35 : Math.PI + 0.35);
                    ctx.stroke();
                });
            } else {
                ctx.shadowColor = '#ff2e63';
                ctx.shadowBlur = 18;
                [-1, 1].forEach((dir) => {
                    ctx.fillStyle = '#ff1e42';
                    ctx.beginPath();
                    ctx.arc(dir * r * 0.34, -r * 0.12, r * 0.12, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#09090b';
                    ctx.beginPath();
                    ctx.arc(dir * r * 0.34, -r * 0.12, r * 0.045, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
            ctx.restore();

            // B. 掌心高速旋轉螺旋能量丸
            const orbHand = j.rightWrist;
            const rr = (isActive ? 44 : 28) * intensity;
            ctx.save();
            ctx.translate(orbHand.x, orbHand.y);
            ctx.globalCompositeOperation = 'screen';

            const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, rr * 1.6);
            rg.addColorStop(0, '#ffffff');
            rg.addColorStop(0.45, '#38bdf8');
            rg.addColorStop(0.8, 'rgba(168, 85, 247, 0.5)');
            rg.addColorStop(1, 'rgba(168, 85, 247, 0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(0, 0, rr * 1.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.rotate(t * 14);
            ctx.strokeStyle = 'rgba(255,255,255,0.88)';
            ctx.lineWidth = 3;
            for (let k = 0; k < 3; k++) {
                ctx.rotate((Math.PI * 2) / 3);
                ctx.beginPath();
                ctx.ellipse(0, 0, rr * 0.95, rr * 0.36, 0, 0, Math.PI * 1.4);
                ctx.stroke();
            }
            ctx.restore();
        }

        /* ---------------- (7) 假面騎士（預設上掀複眼開面戰盔 + 雙觸角 + 旋轉渦輪變身腰帶） ---------------- */
        _drawRiderFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt, waistCenter: wc, chestCenter: cc, torsoWidth: tw } = px;

            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);

            // 雙 V 字霓虹觸角
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#39ff14';
            ctx.shadowBlur = 16;
            [-1, 1].forEach((dir) => {
                ctx.beginPath();
                ctx.moveTo(dir * r * 0.16, -r * 1.04);
                ctx.lineTo(dir * r * 0.84, -r * 1.88);
                ctx.stroke();
            });

            if (faceClearMode) {
                // 【全露臉模式】上掀式騎士戰盔：護目鏡複眼掛在前額上方，兩側科幻護耳環抱，全臉 100% 露出！
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#39ff14';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, -r * 0.25, r * 1.05, Math.PI * 1.12, Math.PI * 1.88);
                ctx.quadraticCurveTo(0, -r * 0.72, -r * 0.96, -r * 0.62);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // 兩側科幻戰甲護耳（臉龐完全鏤空）
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.roundRect(dir > 0 ? r * 0.92 : -r * 1.2, -r * 0.45, r * 0.28, r * 0.86, 10);
                    ctx.fill();
                    ctx.stroke();
                });

                // 上掀式發光霓虹複眼護目鏡（高掛於額頭上方）
                ctx.fillStyle = '#ff2e63';
                ctx.shadowColor = '#ff2e63';
                ctx.shadowBlur = 20;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.ellipse(dir * r * 0.44, -r * 0.92, r * 0.34, r * 0.19, dir * -0.25, 0, Math.PI * 2);
                    ctx.fill();
                });

                // 額頂綠色信號寶石
                ctx.fillStyle = '#39ff14';
                ctx.shadowColor = '#39ff14';
                ctx.beginPath();
                ctx.arc(0, -r * 1.08, r * 0.12, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // 【經典全覆面罩模式】
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#39ff14';
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.02, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#ff2e63';
                ctx.shadowColor = '#ff2e63';
                ctx.shadowBlur = 22;
                [-1, 1].forEach((dir) => {
                    ctx.beginPath();
                    ctx.ellipse(dir * r * 0.44, -r * 0.12, r * 0.36, r * 0.25, dir * -0.35, 0, Math.PI * 2);
                    ctx.fill();
                });

                ctx.fillStyle = '#39ff14';
                ctx.shadowColor = '#39ff14';
                ctx.beginPath();
                ctx.arc(0, -r * 0.65, r * 0.13, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // B. 腰部電漿渦輪變身腰帶
            const bw = tw * 0.96;
            ctx.save();
            ctx.translate(wc.x, wc.y);
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#39ff14';
            ctx.shadowBlur = isActive ? 28 : 14;
            ctx.beginPath();
            ctx.roundRect(-bw * 0.5, -20, bw, 40, 12);
            ctx.fill();
            ctx.stroke();

            ctx.rotate(t * (isActive ? 12 : 4));
            ctx.fillStyle = '#39ff14';
            ctx.beginPath();
            ctx.arc(0, 0, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#04120a';
            ctx.lineWidth = 4;
            for (let i = 0; i < 4; i++) {
                ctx.rotate(Math.PI * 0.5);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(20, 0);
                ctx.stroke();
            }
            ctx.restore();

            // C. 全身雙重加速霓虹電漿環
            if (isActive) {
                ctx.save();
                ctx.translate(cc.x, cc.y);
                ctx.globalCompositeOperation = 'screen';
                [0.45, -0.45].forEach((rot, idx) => {
                    ctx.save();
                    ctx.rotate(rot + Math.sin(t * 3 + idx) * 0.12);
                    ctx.strokeStyle = idx === 0 ? '#39ff14' : '#00f0ff';
                    ctx.lineWidth = 5;
                    ctx.shadowColor = idx === 0 ? '#39ff14' : '#00f0ff';
                    ctx.shadowBlur = 18;
                    ctx.beginPath();
                    ctx.ellipse(0, 0, tw * 1.4 * intensity, tw * 0.42 * intensity, 0, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                });
                ctx.restore();
            }
        }

        /* ---------------- (8) 秋老虎（虎耳 + 額頂王印 + 高透視彩虹潮框眼鏡 + 可愛虎鬚，完全露臉！） ---------------- */
        _drawChillTigerFX(ctx, px, t, poseData, intensity, isActive, faceClearMode) {
            const { headCenter: hc, headRadius: r, headTilt: tilt } = px;

            ctx.save();
            ctx.translate(hc.x, hc.y);
            ctx.rotate(tilt);

            // A. 超萌威風橘黑秋老虎耳朵
            [-1, 1].forEach((dir) => {
                ctx.fillStyle = '#ff8c00';
                ctx.strokeStyle = '#1e1b18';
                ctx.lineWidth = 4;
                ctx.shadowColor = '#ffbe0b';
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.moveTo(dir * r * 0.36, -r * 0.88);
                ctx.lineTo(dir * r * 0.96, -r * 1.52);
                ctx.lineTo(dir * r * 1.08, -r * 0.66);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#ffd6a5';
                ctx.beginPath();
                ctx.moveTo(dir * r * 0.5, -r * 0.9);
                ctx.lineTo(dir * r * 0.88, -r * 1.3);
                ctx.lineTo(dir * r * 0.94, -r * 0.78);
                ctx.closePath();
                ctx.fill();
            });

            // B. 額頭高處發光霓虹「王」字印記（不壓眉眼）
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3.5;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(-r * 0.22, -r * 0.96);
            ctx.lineTo(r * 0.22, -r * 0.96);
            ctx.moveTo(-r * 0.17, -r * 0.82);
            ctx.lineTo(r * 0.17, -r * 0.82);
            ctx.moveTo(-r * 0.24, -r * 0.68);
            ctx.lineTo(r * 0.24, -r * 0.68);
            ctx.moveTo(0, -r * 0.96);
            ctx.lineTo(0, -r * 0.68);
            ctx.stroke();

            // C. 露臉模式：高透光彩虹細框潮鏡（眼神完全看清）+ 兩側可愛霓虹虎鬚；面罩模式：不透明酷墨鏡
            const gHue = (t * 140) % 360;
            ctx.fillStyle = faceClearMode ? `hsla(${gHue}, 100%, 60%, 0.14)` : '#0b0f1f';
            ctx.strokeStyle = `hsl(${gHue}, 100%, 62%)`;
            ctx.lineWidth = faceClearMode ? 3.2 : 4.5;
            ctx.shadowColor = `hsl(${gHue}, 100%, 55%)`;
            ctx.shadowBlur = isActive ? 22 : 12;

            ctx.beginPath();
            ctx.roundRect(-r * 0.84, -r * 0.28, r * 0.74, r * 0.42, 10);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.roundRect(r * 0.1, -r * 0.28, r * 0.74, r * 0.42, 10);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-r * 0.1, -r * 0.1);
            ctx.lineTo(r * 0.1, -r * 0.1);
            ctx.stroke();

            if (faceClearMode) {
                // 臉頰外側可愛霓虹虎鬚（增添辨識度且絕不遮臉）
                ctx.strokeStyle = '#ffbe0b';
                ctx.lineWidth = 2.6;
                ctx.shadowColor = '#ff8c00';
                ctx.shadowBlur = 10;
                [-1, 1].forEach((dir) => {
                    for (let k = -1; k <= 1; k++) {
                        ctx.beginPath();
                        ctx.moveTo(dir * r * 0.88, r * (0.14 + k * 0.13));
                        ctx.lineTo(dir * r * 1.32, r * (0.1 + k * 0.2));
                        ctx.stroke();
                    }
                });
            } else {
                const glint = ((t * 1.4) % 1) * r * 0.6;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
                ctx.fillRect(-r * 0.76 + glint * 0.5, -r * 0.22, r * 0.14, r * 0.3);
                ctx.fillRect(r * 0.18 + glint * 0.5, -r * 0.22, r * 0.14, r * 0.3);
            }

            ctx.restore();
        }

        /**
         * 漫畫集中線
         */
        _drawSpeedLines(ctx, W, H, t, hero, alpha) {
            ctx.save();
            ctx.translate(W * 0.5, H * 0.46);
            const count = 48;
            const innerR = Math.min(W, H) * 0.34;
            const outerR = Math.hypot(W, H) * 0.65;

            for (let i = 0; i < count; i++) {
                const a = (i / count) * Math.PI * 2 + Math.floor(t * 14) * 0.03;
                const jitter = ((i * 73) % 100) / 100;
                const r0 = innerR * (0.88 + jitter * 0.42);
                ctx.fillStyle = i % 3 === 0
                    ? this._hexAlpha(hero.secondary, alpha * 0.34)
                    : `rgba(255, 255, 255, ${alpha * 0.24})`;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
                ctx.lineTo(Math.cos(a - 0.015) * outerR, Math.sin(a - 0.015) * outerR);
                ctx.lineTo(Math.cos(a + 0.015) * outerR, Math.sin(a + 0.015) * outerR);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }

        /**
         * 6. 粒子系統（平時自由擺拍不噴干擾粒子；比出指定姿勢觸發特效或爆發時才綻放炫光！）
         */
        _updateAndDrawParticles(ctx, dtSec, W, H, hero, px, isActive, intensity, shouldSpawn = true) {
            // 僅在觸發指定姿勢特效時持續補充炫光粒子
            const spawnCount = shouldSpawn ? Math.round((isActive ? 4 : 1) * intensity) : 0;
            for (let i = 0; i < spawnCount; i++) {
                if (this.particles.length >= 160) break;
                const colors = [hero.primary, hero.secondary, hero.accent, '#ffffff'];
                const useHand = isActive && Math.random() < 0.55;
                const origin = useHand
                    ? (Math.random() < 0.5 ? px.joints.leftWrist : px.joints.rightWrist)
                    : { x: px.chestCenter.x + (Math.random() - 0.5) * px.torsoWidth * 2.2, y: px.chestCenter.y + (Math.random() - 0.5) * px.torsoHeight * 1.5 };

                this.particles.push({
                    x: origin.x,
                    y: origin.y,
                    vx: (Math.random() - 0.5) * (isActive ? 140 : 65),
                    vy: hero.id === 'ninja' ? (40 + Math.random() * 80) : (-60 - Math.random() * 140),
                    size: 3 + Math.random() * 7,
                    life: 0.6 + Math.random() * 0.75,
                    maxLife: 1.35,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    shape: hero.id === 'sailormoon' || hero.id === 'chilltiger' ? 'star' : (hero.id === 'ninja' ? 'petal' : 'spark'),
                    rot: Math.random() * Math.PI * 2,
                    vrot: (Math.random() - 0.5) * 6
                });
            }

            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.life -= dtSec;
                if (p.life <= 0) {
                    this.particles.splice(i, 1);
                    continue;
                }
                p.x += p.vx * dtSec;
                p.y += p.vy * dtSec;
                p.rot += p.vrot * dtSec;
                const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));

                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);

                if (p.shape === 'star') {
                    this._drawFourPointStar(ctx, 0, 0, p.size * 1.5, p.color);
                } else if (p.shape === 'petal') {
                    ctx.fillStyle = '#ff85b3';
                    ctx.beginPath();
                    ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.65, 0, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillStyle = p.color;
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 10;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }
            ctx.restore();
        }

        /**
         * 7. 變身爆發衝擊環
         */
        _drawBurstShockwave(ctx, center, W, ratio, hero) {
            const progress = 1 - ratio;
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.translate(center.x, center.y);

            // 白色能量瞬閃
            if (progress < 0.22) {
                ctx.fillStyle = `rgba(255,255,255,${(1 - progress / 0.22) * 0.42})`;
                ctx.fillRect(-center.x, -center.y, W, this.height);
            }

            // 雙重擴張衝擊波圓環
            [hero.primary, hero.secondary].forEach((color, idx) => {
                const r = (40 + progress * W * (0.58 + idx * 0.16));
                ctx.strokeStyle = this._hexAlpha(color, (1 - progress) * 0.9);
                ctx.lineWidth = (1 - progress) * 24 + 2;
                ctx.shadowColor = color;
                ctx.shadowBlur = 24;
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.stroke();
            });
            ctx.restore();
        }

        /**
         * 8. 六種合影相框主題
         */
        _drawPhotoFrame(ctx, W, H, t, hero, state) {
            const frame = state.frameStyle || 'cyber_hud';
            if (frame === 'none') return;

            ctx.save();
            if (frame === 'cyber_hud') {
                // 科技感四角取景框與即時戰力讀數
                const pad = 22;
                const corner = 44;
                ctx.strokeStyle = hero.secondary;
                ctx.lineWidth = 4;
                ctx.shadowColor = hero.secondary;
                ctx.shadowBlur = 12;

                const corners = [
                    [pad, pad, 1, 1],
                    [W - pad, pad, -1, 1],
                    [pad, H - pad, 1, -1],
                    [W - pad, H - pad, -1, -1]
                ];
                corners.forEach(([x, y, dx, dy]) => {
                    ctx.beginPath();
                    ctx.moveTo(x, y + dy * corner);
                    ctx.lineTo(x, y);
                    ctx.lineTo(x + dx * corner, y);
                    ctx.stroke();
                });

                ctx.shadowBlur = 0;
                ctx.font = '700 16px Orbitron, sans-serif';
                ctx.fillStyle = hero.secondary;
                ctx.fillText(`MODE // ${hero.enName}`, pad + 14, H - pad - 12);
                ctx.textAlign = 'right';
                ctx.fillText(`POWER ${Math.round(state.poseData.energy)}%`, W - pad - 14, H - pad - 12);
            } else if (frame === 'comic_cover') {
                // 美式熱血英雄漫畫雙框
                ctx.lineWidth = 18;
                ctx.strokeStyle = '#ffd60a';
                ctx.strokeRect(9, 9, W - 18, H - 18);
                ctx.lineWidth = 6;
                ctx.strokeStyle = '#09090b';
                ctx.strokeRect(18, 18, W - 36, H - 36);

                // 右上角漫畫期數方塊
                ctx.fillStyle = '#ff2e2e';
                ctx.strokeStyle = '#09090b';
                ctx.lineWidth = 4;
                ctx.fillRect(W - 165, 28, 134, 54);
                ctx.strokeRect(W - 165, 28, 134, 54);
                ctx.fillStyle = '#ffffff';
                ctx.font = '900 22px Bangers, Orbitron, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('ISSUE #01', W - 98, 63);
            } else if (frame === 'magazine') {
                // 時尚英雄潮流雜誌封面
                ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
                ctx.fillRect(0, 0, W, 94);
                ctx.font = '900 46px Orbitron, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = hero.primary;
                ctx.shadowBlur = 14;
                ctx.fillText('MOTION TRANSFORM', W * 0.5, 62);

                ctx.strokeStyle = 'rgba(255,255,255,0.75)';
                ctx.lineWidth = 3;
                ctx.strokeRect(16, 16, W - 32, H - 32);
            } else if (frame === 'polaroid') {
                // 發光霓虹拍立得相框
                ctx.fillStyle = 'rgba(248, 250, 255, 0.94)';
                ctx.fillRect(0, 0, W, 24);
                ctx.fillRect(0, 0, 24, H);
                ctx.fillRect(W - 24, 0, 24, H);
                ctx.fillRect(0, H - 72, W, 72);

                ctx.strokeStyle = hero.primary;
                ctx.lineWidth = 4;
                ctx.strokeRect(24, 24, W - 48, H - 96);

                ctx.fillStyle = '#111827';
                ctx.font = '900 24px "Noto Sans TC", sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(`Motion Transform Pose · ${hero.name}`, 36, H - 28);
            } else if (frame === 'magical') {
                // 夢幻星辰魔法金邊框
                ctx.strokeStyle = '#ffe066';
                ctx.lineWidth = 5;
                ctx.shadowColor = '#ff4fa3';
                ctx.shadowBlur = 16;
                ctx.strokeRect(20, 20, W - 40, H - 40);
                ctx.lineWidth = 2;
                ctx.strokeRect(30, 30, W - 60, H - 60);

                [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]].forEach(([sx, sy], idx) => {
                    this._drawFourPointStar(ctx, sx, sy, 18 + Math.sin(t * 5 + idx) * 4, '#ffe066');
                });
            }
            ctx.restore();
        }

        /**
         * 將 LiyuChillGuy.svg 移除 <foreignObject> 與 Adobe 私有資料後光柵化至 Origin-Clean 離屏畫布，
         * 確保主畫布永遠 origin-clean，可正常執行 toDataURL() 拍照與 captureStream() 錄影。
         */
        async _loadCleanMascotSprite(svgUrl) {
            try {
                const resp = await fetch(svgUrl);
                if (!resp.ok) throw new Error('SVG 讀取失敗');
                let svgText = await resp.text();

                // 移除會觸發 Chromium Canvas SecurityError 的 foreignObject 與 Adobe PGF 區塊
                svgText = svgText
                    .replace(/<!DOCTYPE[\s\S]*?\]>/gi, '')
                    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
                    .replace(/<i:pgf[\s\S]*?<\/i:pgf>/gi, '')
                    .replace(/<\/?switch>/gi, '')
                    .replace(/\s+xmlns:(x|i|graph)="[^"]*"/gi, '')
                    .replace(/\s+i:[a-zA-Z0-9_-]+="[^"]*"/gi, '')
                    .replace(/&ns_extend;/g, 'http://ns.adobe.com/Extensibility/1.0/')
                    .replace(/&ns_ai;/g, 'http://ns.adobe.com/AdobeIllustrator/10.0/')
                    .replace(/&ns_graphs;/g, 'http://ns.adobe.com/Graphs/1.0/');

                const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
                const blobUrl = URL.createObjectURL(blob);

                const img = new Image();
                img.onload = () => {
                    try {
                        const off = document.createElement('canvas');
                        const aspect = (img.naturalWidth || 595.28) / Math.max(1, img.naturalHeight || 841.89);
                        off.width = 260;
                        off.height = Math.round(260 / aspect);
                        const octx = off.getContext('2d');
                        octx.drawImage(img, 0, 0, off.width, off.height);

                        // 驗證該離屏畫布確實 origin-clean（不拋 SecurityError）
                        off.toDataURL('image/png');

                        this.mascotSprite = off;
                        this.mascotLoaded = true;
                    } catch (_) {
                        this.mascotSprite = null;
                        this.mascotLoaded = false;
                    } finally {
                        URL.revokeObjectURL(blobUrl);
                    }
                };
                img.onerror = () => {
                    URL.revokeObjectURL(blobUrl);
                };
                img.src = blobUrl;
            } catch (_) {
                // 若為 file:// 無網路同源情境，維持不污染主畫布
                this.mascotLoaded = false;
            }
        }

        /**
         * 9. 吉祥物 LiyuChillGuy 入鏡合影貼紙（可拖曳移動）
         */
        _drawPhotoMascot(ctx, W, H, t, hero) {
            if (!this.mascotSprite) return;
            const size = Math.round(W * 0.115);
            const cx = this.mascotPos.x * W;
            const cy = this.mascotPos.y * H + Math.sin(t * 3.5) * 5;
            const aspect = this.mascotSprite.width / Math.max(1, this.mascotSprite.height);
            const drawW = size;
            const drawH = size / aspect;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(Math.sin(t * 2.5) * 0.05);
            ctx.shadowColor = `hsl(${(t * 120) % 360}, 100%, 60%)`;
            ctx.shadowBlur = 22;
            ctx.drawImage(this.mascotSprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
            ctx.restore();

            this.lastMascotBounds = {
                x: cx - drawW * 0.5,
                y: cy - drawH * 0.5,
                w: drawW,
                h: drawH
            };
        }

        /**
         * 10. 六種美術字框 × 八款可自由挑選特效字體合影系統
         */
        _drawFxTextOverlay(ctx, W, H, t, hero, state) {
            const text = state.fxText.trim();
            const style = state.fxTextStyle || 'comic';
            const fontKey = state.fxTextFont || 'sans';
            const fontCfg = FX_FONT_CATALOG[fontKey] || FX_FONT_CATALOG.sans;
            const scale = ((state.fxTextSize || 100) / 100) * (fontCfg.scale || 1);
            const fontSize = Math.round(52 * scale);

            const cx = this.textPos.x * W;
            const cy = this.textPos.y * H;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            ctx.font = `${fontCfg.weight} ${fontSize}px ${fontCfg.family}`;
            const metrics = ctx.measureText(text);
            const textW = Math.min(W * 0.88, metrics.width);
            const boxW = textW + 68;
            const boxH = fontSize * 1.55;

            if (style === 'comic') {
                // 漫畫爆炸多角黃紅框
                ctx.rotate(-0.04 + Math.sin(t * 5) * 0.015);
                this._drawComicBurstShape(ctx, boxW * 0.58, boxH * 0.68, 16, '#ffd60a', '#ff2e2e');

                ctx.lineWidth = Math.max(6, fontSize * 0.17);
                ctx.strokeStyle = '#0b0b0f';
                ctx.lineJoin = 'round';
                ctx.strokeText(text, 0, 2);

                const tg = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
                tg.addColorStop(0, '#ffffff');
                tg.addColorStop(0.5, '#fff07c');
                tg.addColorStop(1, '#ff9f1c');
                ctx.fillStyle = tg;
                ctx.fillText(text, 0, 2);
            } else if (style === 'cyber') {
                // 賽博青粉發光膠囊底板 + 故障錯位字
                ctx.fillStyle = 'rgba(7, 13, 36, 0.78)';
                ctx.strokeStyle = '#00f0ff';
                ctx.lineWidth = 3.5;
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 18);
                ctx.fill();
                ctx.stroke();

                ctx.shadowBlur = 0;
                ctx.fillStyle = 'rgba(255, 46, 147, 0.85)';
                ctx.fillText(text, 3, 2);
                ctx.fillStyle = 'rgba(0, 240, 255, 0.9)';
                ctx.fillText(text, -3, -2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(text, 0, 0);
            } else if (style === 'gold') {
                // 英雄黃金金屬立體字
                ctx.lineWidth = Math.max(7, fontSize * 0.18);
                ctx.strokeStyle = '#4a1d05';
                ctx.lineJoin = 'round';
                ctx.shadowColor = 'rgba(255, 190, 11, 0.75)';
                ctx.shadowBlur = 22;
                ctx.strokeText(text, 0, 4);

                const gg = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
                gg.addColorStop(0, '#fff9db');
                gg.addColorStop(0.45, '#ffd60a');
                gg.addColorStop(0.75, '#f59e0b');
                gg.addColorStop(1, '#fff3b0');
                ctx.fillStyle = gg;
                ctx.fillText(text, 0, 0);

                this._drawFourPointStar(ctx, -textW * 0.52, -fontSize * 0.35, 16, '#ffffff');
                this._drawFourPointStar(ctx, textW * 0.52, fontSize * 0.25, 14, '#ffe066');
            } else if (style === 'magic') {
                // 粉紫夢幻星光魔法字
                ctx.fillStyle = 'rgba(130, 32, 140, 0.52)';
                ctx.strokeStyle = '#ffe066';
                ctx.lineWidth = 3;
                ctx.shadowColor = '#ff4fa3';
                ctx.shadowBlur = 22;
                ctx.beginPath();
                ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 999);
                ctx.fill();
                ctx.stroke();

                ctx.lineWidth = 7;
                ctx.strokeStyle = '#ff2e93';
                ctx.lineJoin = 'round';
                ctx.strokeText(text, 0, 1);

                ctx.fillStyle = '#fff5fb';
                ctx.fillText(text, 0, 1);
            } else if (style === 'beast') {
                // 狂暴橘紅火焰衝擊斜切字
                ctx.transform(1, 0, -0.18, 1, 0, 0);
                ctx.lineWidth = 10;
                ctx.strokeStyle = '#1f0703';
                ctx.lineJoin = 'round';
                ctx.shadowColor = '#ff5400';
                ctx.shadowBlur = 24;
                ctx.strokeText(text, 0, 2);

                const bg = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
                bg.addColorStop(0, '#fff3b0');
                bg.addColorStop(0.5, '#ff7b00');
                bg.addColorStop(1, '#d90429');
                ctx.fillStyle = bg;
                ctx.fillText(text, 0, 2);
            } else {
                // 熱血雙框斜印章
                ctx.rotate(-0.08);
                ctx.fillStyle = 'rgba(180, 14, 38, 0.85)';
                ctx.strokeStyle = '#ffe066';
                ctx.lineWidth = 5;
                ctx.fillRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH);
                ctx.strokeRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH);
                ctx.lineWidth = 2;
                ctx.strokeRect(-boxW * 0.5 + 8, -boxH * 0.5 + 8, boxW - 16, boxH - 16);

                ctx.fillStyle = '#ffffff';
                ctx.fillText(text, 0, 2);
            }

            ctx.restore();

            this.lastTextBounds = {
                x: cx - boxW * 0.5,
                y: cy - boxH * 0.5,
                w: boxW,
                h: boxH
            };
        }

        /**
         * 11. 底部居中或左下低調高質感日期浮水印（避開頂部預覽 HUD 膠囊）
         */
        _drawWatermark(ctx, W, H, hero, playerCount = 1) {
            const d = new Date();
            const dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
            const squadTag = playerCount > 1 ? ` · ${playerCount}P SQUAD` : '';
            ctx.save();
            ctx.font = '700 14px Orbitron, "Noto Sans TC", sans-serif';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
            ctx.shadowBlur = 6;
            ctx.textAlign = 'left';
            ctx.fillText(`MOTION TRANSFORM POSE${squadTag} · ${dateStr}`, 34, H - 56);
            ctx.restore();
        }

        /**
         * 多人模式頭頂角色名牌（1~12 人自動調整膠囊精巧尺寸避免互撞）
         */
        _drawPlayerBadge(ctx, px, player, hero, isEditing) {
            const sc = Math.max(0.62, Math.min(1.0, (player.scaleHint || 1) * 1.15));
            const badgeX = px.headCenter.x;
            const badgeY = Math.max(46, px.headCenter.y - px.headRadius * 1.88);
            const text = `${player.label}·${hero.name}`;
            const fontPx = Math.round(15 * sc);

            ctx.save();
            ctx.font = `800 ${fontPx}px "Noto Sans TC", Orbitron, sans-serif`;
            const textW = ctx.measureText(text).width;
            const w = textW + 20 * sc;
            const h = Math.round(27 * sc);

            ctx.fillStyle = 'rgba(7, 12, 32, 0.84)';
            ctx.strokeStyle = isEditing ? '#ffffff' : player.slotColor;
            ctx.lineWidth = isEditing ? 2.6 : 1.8;
            ctx.shadowColor = player.slotColor;
            ctx.shadowBlur = isEditing ? 14 : 6;
            ctx.beginPath();
            ctx.roundRect(badgeX - w * 0.5, badgeY - h * 0.5, w, h, 999);
            ctx.fill();
            ctx.stroke();

            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, badgeX, badgeY + 1);
            ctx.restore();
        }

        /**
         * 攝影機多人分區感應提示線（1~4人垂直分隔；5~12人前後雙排網格）
         */
        _drawCameraSlotGuides(ctx, W, H, pxPlayers) {
            const anyFallback = pxPlayers.some((item) => item.player.source === 'slot_fallback');
            if (!anyFallback) return;

            const n = pxPlayers.length;
            const cols = n > 4 ? Math.ceil(n / 2) : n;
            const slotW = W / cols;
            ctx.save();
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.24)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 10]);
            for (let i = 1; i < cols; i++) {
                const x = Math.round(slotW * i);
                ctx.beginPath();
                ctx.moveTo(x, 56);
                ctx.lineTo(x, H - 50);
                ctx.stroke();
            }
            if (n > 4) {
                ctx.beginPath();
                ctx.moveTo(24, Math.round(H * 0.5));
                ctx.lineTo(W - 24, Math.round(H * 0.5));
                ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.restore();
        }

        /**
         * 互動姿勢教學：在主舞臺投射半透明霓虹虛線示範輪廓與目標手部靶心
         */
        _drawPracticeGhostGuide(ctx, W, H, t, lesson, playerCount, progress) {
            const layouts = (global.MULTI_LAYOUTS && global.MULTI_LAYOUTS[playerCount]) || [{ cx: 0.5, cyOffset: 0, scale: 1 }];
            const basePresets = global.BASE_PRESETS || {};
            const transformPreset = global.transformPreset;
            const squadMix = ['hero_up', 'sky_point', 'power_spread', 'cross_chest'];

            ctx.save();
            const pulse = 0.72 + Math.sin(t * 6) * 0.22;
            const guideColor = progress >= 75 ? '#39ff14' : '#ffbe0b';

            layouts.forEach((slot, idx) => {
                const pKey = lesson.demoPreset === 'squad_mix'
                    ? squadMix[idx % squadMix.length]
                    : (lesson.demoPreset || 'hero_up');
                const rawPreset = basePresets[pKey] || basePresets.hero_up;
                if (!rawPreset || !transformPreset) return;

                const normJoints = transformPreset(rawPreset, slot.cx, slot.cyOffset, slot.scale);
                const pt = (k) => ({ x: normJoints[k].x * W, y: normJoints[k].y * H });

                const ls = pt('leftShoulder'), rs = pt('rightShoulder');
                const le = pt('leftElbow'), re = pt('rightElbow');
                const lw = pt('leftWrist'), rw = pt('rightWrist');
                const lh = pt('leftHip'), rh = pt('rightHip');
                const head = pt('nose');

                ctx.strokeStyle = this._hexAlpha(guideColor, 0.58 * pulse);
                ctx.lineWidth = 5;
                ctx.lineCap = 'round';
                ctx.setLineDash([12, 9]);
                ctx.shadowColor = guideColor;
                ctx.shadowBlur = 16;

                // 示範虛線骨架
                const lines = [
                    [ls, rs], [ls, le], [le, lw], [rs, re], [re, rw], [ls, lh], [rs, rh], [lh, rh]
                ];
                lines.forEach(([a, b]) => {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                });

                // 頭部參考圈
                ctx.beginPath();
                ctx.arc(head.x, head.y - 6, 30 * slot.scale, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);

                // 雙手目標發光靶心環
                [lw, rw].forEach((hand) => {
                    const ringR = (22 + Math.sin(t * 8) * 5) * slot.scale;
                    ctx.strokeStyle = guideColor;
                    ctx.lineWidth = 3.5;
                    ctx.beginPath();
                    ctx.arc(hand.x, hand.y, ringR, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.fillStyle = this._hexAlpha(guideColor, 0.34);
                    ctx.beginPath();
                    ctx.arc(hand.x, hand.y, ringR * 0.5, 0, Math.PI * 2);
                    ctx.fill();
                });
            });
            ctx.restore();
        }

        /**
         * 選配顯示 AI 骨架感應線
         */
        _drawSkeletonOverlay(ctx, px, hero) {
            const j = px.joints;
            const pairs = [
                [j.leftShoulder, j.rightShoulder],
                [j.leftShoulder, j.leftElbow],
                [j.leftElbow, j.leftWrist],
                [j.rightShoulder, j.rightElbow],
                [j.rightElbow, j.rightWrist],
                [j.leftShoulder, j.leftHip],
                [j.rightShoulder, j.rightHip],
                [j.leftHip, j.rightHip]
            ];
            ctx.save();
            ctx.strokeStyle = this._hexAlpha(hero.secondary, 0.82);
            ctx.lineWidth = 3;
            ctx.setLineDash([7, 5]);
            pairs.forEach(([a, b]) => {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            });
            ctx.setLineDash([]);
            Object.values(j).forEach((pt) => {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = hero.primary;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            });
            ctx.restore();
        }

        /* ---------------- 幾何輔助繪圖 ---------------- */
        _drawFourPointStar(ctx, x, y, r, color) {
            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? r : r * 0.28;
                const a = (i * Math.PI) / 4;
                if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        _drawCrescentMoon(ctx, x, y, r, color) {
            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0.22 * Math.PI, 1.78 * Math.PI, false);
            ctx.arc(r * 0.36, 0, r * 0.78, 1.66 * Math.PI, 0.34 * Math.PI, true);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        _drawLightningBolt(ctx, x1, y1, x2, y2, color) {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.shadowColor = color;
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            const steps = 4;
            for (let i = 1; i < steps; i++) {
                const r = i / steps;
                const mx = x1 + (x2 - x1) * r + (Math.random() - 0.5) * 32;
                const my = y1 + (y2 - y1) * r + (Math.random() - 0.5) * 32;
                ctx.lineTo(mx, my);
            }
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.restore();
        }

        _drawComicBurstShape(ctx, rx, ry, spikes, fill, stroke) {
            ctx.save();
            ctx.fillStyle = fill;
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 6;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            const total = spikes * 2;
            for (let i = 0; i < total; i++) {
                const a = (i / total) * Math.PI * 2;
                const mult = i % 2 === 0 ? 1.15 : 0.84;
                const x = Math.cos(a) * rx * mult;
                const y = Math.sin(a) * ry * mult;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        _hexAlpha(hex, alpha) {
            if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
                return `rgba(0, 240, 255, ${alpha})`;
            }
            let h = hex.slice(1);
            if (h.length === 3) h = h.split('').map((c) => c + c).join('');
            const r = parseInt(h.slice(0, 2), 16);
            const g = parseInt(h.slice(2, 4), 16);
            const b = parseInt(h.slice(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
    }

    /**
     * 互動姿勢教學教室：右側小畫布動態姿勢分解示範渲染器
     * 循環展示「準備動作 → 招牌變身動作 → 能量爆發光環」，支援單人與多人戰隊示範。
     */
    class PoseCoachDemoRenderer {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas ? canvas.getContext('2d') : null;
        }

        render(nowMs, lesson) {
            if (!this.ctx || !lesson) return;
            const ctx = this.ctx;
            const W = this.canvas.width;
            const H = this.canvas.height;
            const t = nowMs * 0.001;
            const presets = global.BASE_PRESETS || {};
            const transformPreset = global.transformPreset;
            if (!presets.idle || !transformPreset) return;

            ctx.clearRect(0, 0, W, H);

            // 背景微光網格
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.09)';
            ctx.lineWidth = 1;
            for (let x = 0; x < W; x += 28) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
            }
            for (let y = 0; y < H; y += 28) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }

            // 循環動作權重（0=待機 -> 1=維持招牌姿勢）
            const cycle = (t * 0.55) % 1;
            let blend = 0;
            if (cycle < 0.22) blend = cycle / 0.22;
            else if (cycle < 0.78) blend = 1;
            else blend = Math.max(0, 1 - (cycle - 0.78) / 0.22);
            // Smoothstep
            blend = blend * blend * (3 - 2 * blend);

            const isSquad = lesson.demoPreset === 'squad_mix';
            const actors = isSquad
                ? [
                    { cx: 0.24, scale: 0.68, preset: 'hero_up', color: '#00f0ff', tag: 'P1' },
                    { cx: 0.50, scale: 0.74, preset: 'sky_point', color: '#ff2e93', tag: 'P2' },
                    { cx: 0.76, scale: 0.68, preset: 'power_spread', color: '#ffbe0b', tag: 'P3' }
                ]
                : [
                    { cx: 0.50, scale: 0.96, preset: lesson.demoPreset || 'hero_up', color: '#00f0ff', tag: '' }
                ];

            actors.forEach((actor) => {
                const startJ = transformPreset(presets.idle, actor.cx, 0.04, actor.scale);
                const endJ = transformPreset(presets[actor.preset] || presets.hero_up, actor.cx, 0.04, actor.scale);
                const cur = {};
                for (const k of Object.keys(startJ)) {
                    cur[k] = {
                        x: (startJ[k].x + (endJ[k].x - startJ[k].x) * blend) * W,
                        y: (startJ[k].y + (endJ[k].y - startJ[k].y) * blend) * H
                    };
                }

                // 動作達標時綻放能量光環
                if (blend > 0.75) {
                    const ringAlpha = (blend - 0.75) * 3.2;
                    const cx = (cur.leftShoulder.x + cur.rightShoulder.x) * 0.5;
                    const cy = (cur.leftShoulder.y + cur.leftHip.y) * 0.5;
                    const rad = (24 + ((t * 48) % 36)) * actor.scale;
                    ctx.save();
                    ctx.strokeStyle = actor.color;
                    ctx.globalAlpha = Math.max(0, 0.65 * ringAlpha * (1 - ((t * 48) % 36) / 36));
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }

                // 繪製教學小人骨架
                ctx.save();
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = actor.color;
                ctx.shadowColor = actor.color;
                ctx.shadowBlur = 10;
                ctx.lineWidth = 5 * actor.scale;

                const segs = [
                    [cur.leftShoulder, cur.rightShoulder],
                    [cur.leftShoulder, cur.leftElbow],
                    [cur.leftElbow, cur.leftWrist],
                    [cur.rightShoulder, cur.rightElbow],
                    [cur.rightElbow, cur.rightWrist],
                    [cur.leftShoulder, cur.leftHip],
                    [cur.rightShoulder, cur.rightHip],
                    [cur.leftHip, cur.rightHip]
                ];
                segs.forEach(([a, b]) => {
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                });

                // 雙腿
                const footY = H * 0.91;
                ctx.beginPath();
                ctx.moveTo(cur.leftHip.x, cur.leftHip.y);
                ctx.lineTo(cur.leftHip.x - 8 * actor.scale, footY);
                ctx.moveTo(cur.rightHip.x, cur.rightHip.y);
                ctx.lineTo(cur.rightHip.x + 8 * actor.scale, footY);
                ctx.stroke();

                // 頭部
                ctx.fillStyle = '#0f1b44';
                ctx.lineWidth = 3 * actor.scale;
                ctx.beginPath();
                ctx.arc(cur.nose.x, cur.nose.y - 4 * actor.scale, 13 * actor.scale, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // 發光重點雙手
                [cur.leftWrist, cur.rightWrist].forEach((wp) => {
                    ctx.fillStyle = '#ffbe0b';
                    ctx.shadowColor = '#ffbe0b';
                    ctx.beginPath();
                    ctx.arc(wp.x, wp.y, 5.5 * actor.scale, 0, Math.PI * 2);
                    ctx.fill();
                });

                // 多人標記
                if (actor.tag) {
                    ctx.shadowBlur = 0;
                    ctx.fillStyle = '#ffffff';
                    ctx.font = '800 11px Orbitron, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(actor.tag, cur.nose.x, cur.nose.y - 22 * actor.scale);
                }
                ctx.restore();
            });

            // 動作方向導引標語
            ctx.save();
            ctx.fillStyle = blend > 0.72 ? '#39ff14' : 'rgba(255, 255, 255, 0.75)';
            ctx.font = '700 11px "Noto Sans TC", sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(blend > 0.72 ? '維持動作觸發變身！' : '準備起手式...', W - 10, H - 10);
            ctx.restore();
        }
    }

    global.HERO_ROSTER = HERO_ROSTER;
    global.FX_FONT_CATALOG = FX_FONT_CATALOG;
    global.FUN_GLOBAL_SLOGANS = FUN_GLOBAL_SLOGANS;
    global.getHeroById = getHeroById;
    global.TransformEffectsRenderer = TransformEffectsRenderer;
    global.PoseCoachDemoRenderer = PoseCoachDemoRenderer;
})(window);
