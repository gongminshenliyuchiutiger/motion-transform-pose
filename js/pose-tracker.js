/**
 * Motion Transform Pose — 多人體感骨架追蹤、姿勢教學資料庫與招牌姿勢辨識引擎
 * 支援 1~4 人同時同框：單人 MediaPipe Pose + 多人 MoveNet MultiPose Lightning + 分槽備援 + 虛擬戰隊模特。
 */
(function (global) {
    'use strict';

    const MAX_PLAYERS = 12;

    const PLAYER_COLORS = [
        '#00f0ff', '#ff2e93', '#ffbe0b', '#39ff14',
        '#a855f7', '#ff6b35', '#38bdf8', '#fb7185',
        '#facc15', '#2dd4bf', '#c084fc', '#fb923c'
    ];

    const POSE_LABELS = {
        idle: '待機變身架勢',
        hands_up: '雙手高舉 · 變身爆發！',
        cross_chest: '胸前聚能 · 核心超頻！',
        power_spread: '雙臂展開 · 必殺全開！',
        sky_point: '單手指天 · 英雄起飛！',
        kame_charge: '雙掌合攏 · 終極聚氣！'
    };

    // 基準中心人物骨架（單人中心 x=0.5, scale=1）
    const BASE_PRESETS = {
        idle: {
            nose: { x: 0.50, y: 0.25 },
            leftShoulder: { x: 0.42, y: 0.40 },
            rightShoulder: { x: 0.58, y: 0.40 },
            leftElbow: { x: 0.36, y: 0.56 },
            rightElbow: { x: 0.64, y: 0.56 },
            leftWrist: { x: 0.38, y: 0.70 },
            rightWrist: { x: 0.62, y: 0.70 },
            leftHip: { x: 0.44, y: 0.72 },
            rightHip: { x: 0.56, y: 0.72 }
        },
        hero_up: {
            nose: { x: 0.50, y: 0.27 },
            leftShoulder: { x: 0.42, y: 0.42 },
            rightShoulder: { x: 0.58, y: 0.42 },
            leftElbow: { x: 0.35, y: 0.28 },
            rightElbow: { x: 0.65, y: 0.28 },
            leftWrist: { x: 0.37, y: 0.12 },
            rightWrist: { x: 0.63, y: 0.12 },
            leftHip: { x: 0.44, y: 0.73 },
            rightHip: { x: 0.56, y: 0.73 }
        },
        cross_chest: {
            nose: { x: 0.50, y: 0.25 },
            leftShoulder: { x: 0.42, y: 0.41 },
            rightShoulder: { x: 0.58, y: 0.41 },
            leftElbow: { x: 0.34, y: 0.55 },
            rightElbow: { x: 0.66, y: 0.55 },
            leftWrist: { x: 0.52, y: 0.47 },
            rightWrist: { x: 0.48, y: 0.47 },
            leftHip: { x: 0.44, y: 0.73 },
            rightHip: { x: 0.56, y: 0.73 }
        },
        power_spread: {
            nose: { x: 0.50, y: 0.25 },
            leftShoulder: { x: 0.42, y: 0.41 },
            rightShoulder: { x: 0.58, y: 0.41 },
            leftElbow: { x: 0.28, y: 0.43 },
            rightElbow: { x: 0.72, y: 0.43 },
            leftWrist: { x: 0.16, y: 0.40 },
            rightWrist: { x: 0.84, y: 0.40 },
            leftHip: { x: 0.44, y: 0.73 },
            rightHip: { x: 0.56, y: 0.73 }
        },
        sky_point: {
            nose: { x: 0.50, y: 0.25 },
            leftShoulder: { x: 0.42, y: 0.41 },
            rightShoulder: { x: 0.58, y: 0.41 },
            leftElbow: { x: 0.36, y: 0.56 },
            rightElbow: { x: 0.64, y: 0.27 },
            leftWrist: { x: 0.40, y: 0.64 },
            rightWrist: { x: 0.62, y: 0.10 },
            leftHip: { x: 0.44, y: 0.73 },
            rightHip: { x: 0.56, y: 0.73 }
        },
        kame_charge: {
            nose: { x: 0.50, y: 0.26 },
            leftShoulder: { x: 0.42, y: 0.41 },
            rightShoulder: { x: 0.58, y: 0.41 },
            leftElbow: { x: 0.33, y: 0.58 },
            rightElbow: { x: 0.55, y: 0.60 },
            leftWrist: { x: 0.39, y: 0.56 },
            rightWrist: { x: 0.42, y: 0.58 },
            leftHip: { x: 0.44, y: 0.73 },
            rightHip: { x: 0.56, y: 0.73 }
        }
    };

    // 六大互動姿勢教學課程（涵蓋單人招牌與多人戰隊合體！）
    const POSE_TUTORIAL_LESSONS = [
        {
            id: 'lesson_hands_up',
            title: '英雄覺醒 · 雙手高舉',
            shortSub: '雙手舉過頭頂觸發變身光柱',
            icon: 'fa-solid fa-hand-fist',
            demoPreset: 'hero_up',
            targetPoseId: 'hands_up',
            requireMultiplayer: false,
            bestHeroes: '推薦角色：全英雄 / 超級賽亞人 / 鋼鐵人',
            tip: '雙手高舉過頭頂並保持 1 秒，引爆全身變身衝擊波！',
            steps: [
                '面向鏡頭站穩，雙腳與肩同寬挺胸。',
                '左右雙手同時向上高舉超過頭頂高度。',
                '維持 1 秒等待蓄力條滿格，立即觸發全屏大爆發！'
            ]
        },
        {
            id: 'lesson_cross_chest',
            title: '核心超頻 · 胸前交叉',
            shortSub: '雙腕靠攏胸口啟動反應爐／變身帶',
            icon: 'fa-solid fa-shield-halved',
            demoPreset: 'cross_chest',
            targetPoseId: 'cross_chest',
            requireMultiplayer: false,
            bestHeroes: '推薦角色：鋼鐵人 / 假面騎士 / 金剛捶胸',
            tip: '將雙手收回胸口中央交叉或合掌，瞬間點燃胸口核心！',
            steps: [
                '雙肘微向外張開，展現英雄挺拔氣勢。',
                '雙手手腕向胸口正中央靠近交叉（或握拳捶胸）。',
                '對準胸前發光核心停留 1 秒，解鎖核心超頻特效！'
            ]
        },
        {
            id: 'lesson_power_spread',
            title: '必殺全開 · 雙臂展開',
            shortSub: '雙臂向兩側平舉展開雷射與披風',
            icon: 'fa-solid fa-arrows-left-right-to-line',
            demoPreset: 'power_spread',
            targetPoseId: 'power_spread',
            requireMultiplayer: false,
            bestHeroes: '推薦角色：鋼鐵人衝擊炮 / 超人熱視線 / 金剛震波',
            tip: '雙臂向左右兩側用力伸展呈 T 字形，釋放雙掌光束！',
            steps: [
                '身體面向正前方，抬頭直視鏡頭。',
                '左右雙臂向兩側水平完全張開至約肩膀高度。',
                '掌心朝前或向外展開，雙掌衝擊炮與雷射立即發射！'
            ]
        },
        {
            id: 'lesson_sky_point',
            title: '月光起飛 · 單手指天',
            shortSub: '單手高舉指向天空召喚星杖與起飛',
            icon: 'fa-solid fa-wand-sparkles',
            demoPreset: 'sky_point',
            targetPoseId: 'sky_point',
            requireMultiplayer: false,
            bestHeroes: '推薦角色：美少女戰士 / 超人起飛 / 秋老虎',
            tip: '一手插腰或放胸側，另一手直指天空，帥氣變身！',
            steps: [
                '將慣用手筆直向上高舉過頭頂，指向天空。',
                '另一隻手自然插腰或收在胸腹側邊保持平衡。',
                '美少女戰士將幻化月光星杖，超人立刻展開音爆起飛環！'
            ]
        },
        {
            id: 'lesson_kame_charge',
            title: '終極聚氣 · 雙掌集氣',
            shortSub: '雙掌合攏於身體一側凝聚能量球',
            icon: 'fa-solid fa-sun',
            demoPreset: 'kame_charge',
            targetPoseId: 'kame_charge',
            requireMultiplayer: false,
            bestHeroes: '推薦角色：超級賽亞人 / 疾風忍者螺旋丸',
            tip: '將雙掌靠攏在腰胸一側做出集氣手勢，凝聚終極光球！',
            steps: [
                '身體微微側身，雙手同時移至身體左側或右側腰胸旁。',
                '雙手手掌上下或左右貼近形成碗狀集氣手勢。',
                '能量球會在雙掌間瞬間膨脹發光，拍照效果超震撼！'
            ]
        },
        {
            id: 'lesson_squad_combo',
            title: '英雄戰隊 · 多人合體大招',
            shortSub: '2～12 人各自變身同框擺出戰隊陣型',
            icon: 'fa-solid fa-people-group',
            demoPreset: 'squad_mix',
            targetPoseId: 'any_active_team',
            requireMultiplayer: true,
            bestHeroes: '推薦模式：2～12人同框各選不同角色大合照',
            tip: '切換為多人模式，每人同時擺出任意招牌動作，啟動全隊超連攜！',
            steps: [
                '先在頂部選擇 2～12 人模式，點擊 P1～P12 各自挑選不同英雄。',
                '朋友們站成單排或前後雙排（或於虛擬模特中點選「戰隊」）。',
                '全體同時舉手、展臂或聚氣，即觸發英雄戰隊合體大爆發！'
            ]
        }
    ];

    /**
     * 動態生成 1～12 人黃金電影海報隊形：
     * 1～4 人採單排大比例陣型；5～12 人自動編排為「後排高站 + 前排錯位低站」雙排階梯隊形，確保每個人臉龐 100% 露臉不重疊！
     */
    function buildMultiLayout(count) {
        const n = Math.max(1, Math.min(MAX_PLAYERS, Number(count) || 1));
        if (n === 1) return [{ cx: 0.50, cyOffset: 0.00, scale: 1.00, row: 0 }];
        if (n === 2) {
            return [
                { cx: 0.30, cyOffset: 0.02, scale: 0.85, row: 0 },
                { cx: 0.70, cyOffset: 0.02, scale: 0.85, row: 0 }
            ];
        }
        if (n === 3) {
            return [
                { cx: 0.21, cyOffset: 0.04, scale: 0.74, row: 0 },
                { cx: 0.50, cyOffset: 0.01, scale: 0.78, row: 0 },
                { cx: 0.79, cyOffset: 0.04, scale: 0.74, row: 0 }
            ];
        }
        if (n === 4) {
            return [
                { cx: 0.16, cyOffset: 0.05, scale: 0.65, row: 0 },
                { cx: 0.39, cyOffset: 0.02, scale: 0.68, row: 0 },
                { cx: 0.61, cyOffset: 0.02, scale: 0.68, row: 0 },
                { cx: 0.84, cyOffset: 0.05, scale: 0.65, row: 0 }
            ];
        }

        // 5～12 人：雙排錯位階梯合照隊形（先排後排再排前排，自然構成正確前後景 Z-Order）
        const backCount = Math.ceil(n / 2);
        const frontCount = n - backCount;
        const slots = [];

        const backScale = backCount >= 6 ? 0.43 : (backCount === 5 ? 0.47 : (backCount === 4 ? 0.52 : 0.57));
        const frontScale = backScale + 0.05;
        const marginBack = backCount >= 6 ? 0.10 : 0.13;
        const marginFront = frontCount >= 6 ? 0.13 : (frontCount === backCount ? 0.16 : 0.18);

        for (let i = 0; i < backCount; i++) {
            const ratio = backCount === 1 ? 0.5 : i / (backCount - 1);
            const cx = marginBack + ratio * (1 - marginBack * 2);
            // 微微圓弧高低感
            const arch = Math.abs(ratio - 0.5) * 0.03;
            slots.push({ cx, cyOffset: -0.14 + arch, scale: backScale, row: 0 });
        }

        for (let i = 0; i < frontCount; i++) {
            const ratio = frontCount === 1 ? 0.5 : i / (frontCount - 1);
            // 若前後排人數相等，微幅往右錯開半步以露出後排臉部
            const stagger = (frontCount === backCount) ? 0.032 : 0;
            const cx = Math.min(0.91, marginFront + ratio * (1 - marginFront * 2) + stagger);
            slots.push({ cx, cyOffset: 0.14, scale: frontScale, row: 1 });
        }
        return slots;
    }

    const MULTI_LAYOUTS = {};
    for (let c = 1; c <= MAX_PLAYERS; c++) {
        MULTI_LAYOUTS[c] = buildMultiLayout(c);
    }

    const AUTO_SEQUENCE = ['hero_up', 'power_spread', 'cross_chest', 'sky_point', 'kame_charge'];
    const SQUAD_MIX_POSES = ['hero_up', 'sky_point', 'cross_chest', 'kame_charge', 'hero_up', 'sky_point'];

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function dist(a, b) {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }

    /**
     * 將單人基準骨架依指定中心與縮放倍率轉換成該玩家槽的目標座標
     */
    function transformPreset(preset, cx, cyOffset, scale) {
        const out = {};
        const pivotY = 0.52;
        for (const key of Object.keys(preset)) {
            out[key] = {
                x: cx + (preset[key].x - 0.5) * scale,
                y: pivotY + cyOffset + (preset[key].y - pivotY) * scale
            };
        }
        return out;
    }

    class PoseTracker {
        constructor(options = {}) {
            this.onStatusChange = options.onStatusChange || (() => {});
            this.onBurstReady = options.onBurstReady || (() => {});

            this.mode = 'demo'; // 'demo' | 'camera' | 'photo'
            this.playerCount = 1; // 1..12
            this.mirrored = true;
            this.sensitivity = 2; // 1..3
            this.demoPreset = 'idle'; // 預設自然輕鬆自由擺拍，比出指定姿勢才觸發大招特效！

            // 單人高精度引擎：MediaPipe Pose
            this.mpPose = null;
            this.mpReady = false;
            this.mpBusy = false;
            this.mpFailed = false;
            this.latestMpLandmarks = null;
            this.lastMpDetectionMs = 0;

            // 多人同時追蹤引擎：MoveNet MultiPose Lightning
            this.multiDetector = null;
            this.multiReady = false;
            this.multiBusy = false;
            this.multiFailed = false;
            this.latestMultiPoses = [];
            this.lastMultiDetectionMs = 0;

            // 離線與分槽光流備援畫布（最多支援 12 槽）
            this.diffCanvas = document.createElement('canvas');
            this.diffCanvas.width = 96;
            this.diffCanvas.height = 54;
            this.diffCtx = this.diffCanvas.getContext('2d', { willReadFrequently: true });
            this.prevFrameData = null;
            this.slotActivity = Array.from({ length: MAX_PLAYERS }, () => ({ top: false, side: false }));

            // 最多 12 位玩家槽平滑骨架與手動拖曳覆寫（預設輕鬆自然站姿）
            this.slotJoints = [];
            this.manualOverrides = [];
            for (let i = 0; i < MAX_PLAYERS; i++) {
                this.slotJoints.push(this._clonePreset(BASE_PRESETS.idle));
                this.manualOverrides.push({ leftWrist: null, rightWrist: null, offsetX: 0, offsetY: 0 });
            }

            // 整體蓄力條狀態
            this.energy = 0;
            this.lastBurstTime = 0;
            this.autoIndex = 0;
            this.autoTimer = 0;
        }

        _clonePreset(preset) {
            const copy = {};
            for (const key of Object.keys(preset)) {
                copy[key] = { x: preset[key].x, y: preset[key].y };
            }
            return copy;
        }

        setPlayerCount(count) {
            this.playerCount = Math.max(1, Math.min(MAX_PLAYERS, Number(count) || 1));
            this.clearAllManualOverrides();
            if (this.mode === 'camera') {
                if (this.playerCount > 1) {
                    this._initMultiPose();
                } else {
                    this._initMediaPipe();
                }
            }
        }

        setMode(newMode) {
            this.mode = newMode;
            this.clearAllManualOverrides();
            if (newMode === 'camera') {
                if (this.playerCount > 1) {
                    this._initMultiPose();
                } else {
                    this._initMediaPipe();
                }
            }
        }

        setMirrored(isMirrored) {
            this.mirrored = Boolean(isMirrored);
        }

        setSensitivity(level) {
            this.sensitivity = Math.max(1, Math.min(3, Number(level) || 2));
        }

        setDemoPreset(presetName) {
            this.demoPreset = presetName;
            for (let i = 0; i < MAX_PLAYERS; i++) {
                this.manualOverrides[i].leftWrist = null;
                this.manualOverrides[i].rightWrist = null;
            }
        }

        /**
         * 拖曳指定玩家的左手或右手
         */
        setManualHand(slotIndex, side, nx, ny) {
            const ov = this.manualOverrides[slotIndex];
            if (!ov) return;
            const key = side === 'left' ? 'leftWrist' : 'rightWrist';
            ov[key] = {
                x: Math.max(0.04, Math.min(0.96, nx)),
                y: Math.max(0.05, Math.min(0.94, ny))
            };
        }

        /**
         * 拖曳指定玩家的整體站位偏移（特別適合 1~12 人本地照片合成精準對位！）
         */
        setManualPlayerOffset(slotIndex, dx, dy) {
            const ov = this.manualOverrides[slotIndex];
            if (!ov) return;
            ov.offsetX = Math.max(-0.46, Math.min(0.46, ov.offsetX + dx));
            ov.offsetY = Math.max(-0.38, Math.min(0.38, ov.offsetY + dy));
        }

        clearAllManualOverrides() {
            for (let i = 0; i < MAX_PLAYERS; i++) {
                this.manualOverrides[i] = { leftWrist: null, rightWrist: null, offsetX: 0, offsetY: 0 };
            }
        }

        /**
         * 初始化單人 MediaPipe Pose
         */
        async _initMediaPipe() {
            if (this.mpReady || this.mpFailed) return;
            let waited = 0;
            while (typeof global.Pose !== 'function' && waited < 3000) {
                await new Promise((r) => setTimeout(r, 200));
                waited += 200;
            }
            if (typeof global.Pose !== 'function') {
                this.mpFailed = true;
                this.onStatusChange('光流體感備援模式');
                return;
            }
            try {
                const pose = new global.Pose({
                    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`
                });
                pose.setOptions({
                    modelComplexity: 1,
                    smoothLandmarks: true,
                    enableSegmentation: false,
                    minDetectionConfidence: 0.5,
                    minTrackingConfidence: 0.5
                });
                pose.onResults((results) => {
                    if (results && results.poseLandmarks && results.poseLandmarks.length >= 25) {
                        this.latestMpLandmarks = results.poseLandmarks;
                        this.lastMpDetectionMs = performance.now();
                    }
                });
                this.mpPose = pose;
                this.mpReady = true;
                if (this.playerCount === 1) {
                    this.onStatusChange('AI 單人骨架追蹤中');
                }
            } catch (_) {
                this.mpFailed = true;
                this.onStatusChange('光流體感備援模式');
            }
        }

        /**
         * 初始化多人 MoveNet MultiPose Lightning（支援同畫面同時追蹤最多 6 人）
         */
        async _initMultiPose() {
            if (this.multiReady || this.multiFailed) return;
            this.onStatusChange('正在啟動 AI 多人骨架引擎...');
            let waited = 0;
            while ((!global.poseDetection || !global.tf) && waited < 4000) {
                await new Promise((r) => setTimeout(r, 250));
                waited += 250;
            }
            if (!global.poseDetection || !global.tf) {
                this.multiFailed = true;
                this.onStatusChange(`分區多人感應模式 (${this.playerCount}人)`);
                this._initMediaPipe();
                return;
            }
            try {
                await global.tf.ready();
                const detector = await global.poseDetection.createDetector(
                    global.poseDetection.SupportedModels.MoveNet,
                    {
                        modelType: global.poseDetection.movenet.modelType.MULTIPOSE_LIGHTNING,
                        enableSmoothing: true,
                        minPoseScore: 0.22
                    }
                );
                this.multiDetector = detector;
                this.multiReady = true;
                this.onStatusChange(`AI 多人同時追蹤中 (${this.playerCount}人)`);
            } catch (_) {
                this.multiFailed = true;
                this.onStatusChange(`分區多人感應模式 (${this.playerCount}人)`);
                this._initMediaPipe();
            }
        }

        /**
         * 靜態本地照片單人／多人辨識
         */
        async detectStaticImage(imgElement) {
            this.latestMpLandmarks = null;
            this.latestMultiPoses = [];

            if (this.playerCount > 1) {
                await this._initMultiPose();
                if (this.multiReady && this.multiDetector) {
                    try {
                        const poses = await this.multiDetector.estimatePoses(imgElement);
                        if (poses && poses.length > 0) {
                            this.latestMultiPoses = this._normalizeMoveNetPoses(
                                poses,
                                imgElement.naturalWidth || 1280,
                                imgElement.naturalHeight || 720,
                                false
                            );
                            this.lastMultiDetectionMs = performance.now();
                            return;
                        }
                    } catch (_) {}
                }
            }

            await this._initMediaPipe();
            if (this.mpReady && this.mpPose) {
                try {
                    await this.mpPose.send({ image: imgElement });
                } catch (_) {}
            }
        }

        /**
         * 攝影機每幀送交對應 AI 引擎（單人 MediaPipe / 多人 MoveNet MultiPose）
         */
        feedVideoFrame(videoEl) {
            if (this.mode !== 'camera' || !videoEl || videoEl.readyState < 2) return;

            if (this.playerCount > 1) {
                if (this.multiReady && !this.multiFailed) {
                    if (this.multiBusy) return;
                    this.multiBusy = true;
                    this.multiDetector.estimatePoses(videoEl)
                        .then((poses) => {
                            if (poses && poses.length > 0) {
                                this.latestMultiPoses = this._normalizeMoveNetPoses(
                                    poses,
                                    videoEl.videoWidth || 1280,
                                    videoEl.videoHeight || 720,
                                    this.mirrored
                                );
                                this.lastMultiDetectionMs = performance.now();
                            }
                        })
                        .catch(() => {
                            this.multiFailed = true;
                            this.onStatusChange(`分區多人感應模式 (${this.playerCount}人)`);
                        })
                        .finally(() => {
                            this.multiBusy = false;
                        });
                    return;
                }
                // MoveNet 尚未載入完成前，使用分區光流多人動態感應
                this._computeSlotMotionFallback(videoEl);
                return;
            }

            // 單人模式優先使用 MediaPipe Pose
            if (!this.mpReady || this.mpFailed) {
                this._computeSlotMotionFallback(videoEl);
                return;
            }
            if (this.mpBusy) return;
            this.mpBusy = true;
            this.mpPose.send({ image: videoEl })
                .catch(() => {
                    this.mpFailed = true;
                    this.onStatusChange('光流體感備援模式');
                })
                .finally(() => {
                    this.mpBusy = false;
                });
        }

        /**
         * 將 MoveNet MultiPose 17 點結果正規化至 0..1 並依畫面由左至右排序（對應 P1..P4）
         */
        _normalizeMoveNetPoses(poses, vw, vh, mirrored) {
            const valid = [];
            for (const p of poses) {
                if (!p.keypoints || p.keypoints.length < 13) continue;
                const kp = p.keypoints;
                const getPt = (idx) => {
                    const pt = kp[idx];
                    const nx = Math.max(0.02, Math.min(0.98, pt.x / Math.max(1, vw)));
                    const ny = Math.max(0.02, Math.min(0.98, pt.y / Math.max(1, vh)));
                    return { x: mirrored ? 1 - nx : nx, y: ny, score: pt.score || 0 };
                };

                const nose = getPt(0);
                const lShoulder = getPt(5);
                const rShoulder = getPt(6);
                if (lShoulder.score < 0.18 && rShoulder.score < 0.18 && nose.score < 0.2) continue;

                const swap = lShoulder.x > rShoulder.x;
                const pick = (a, b) => (swap ? getPt(b) : getPt(a));

                const ls = pick(5, 6);
                const rs = pick(6, 5);
                const centerX = (ls.x + rs.x) * 0.5;

                valid.push({
                    centerX,
                    joints: {
                        nose,
                        leftShoulder: ls,
                        rightShoulder: rs,
                        leftElbow: pick(7, 8),
                        rightElbow: pick(8, 7),
                        leftWrist: pick(9, 10),
                        rightWrist: pick(10, 9),
                        leftHip: pick(11, 12),
                        rightHip: pick(12, 11)
                    },
                    extraFace: {
                        leftEye: pick(1, 2),
                        rightEye: pick(2, 1),
                        leftEar: pick(3, 4),
                        rightEar: pick(4, 3)
                    }
                });
            }

            // 由左到右排序，最多支援取 12 筆偵測結果
            valid.sort((a, b) => a.centerX - b.centerX);
            return valid.slice(0, MAX_PLAYERS);
        }

        /**
         * 分槽光流動態備援：1~4 人採單排垂直分槽；5~12 人採上下雙排對應網格各自偵測揮動！
         */
        _computeSlotMotionFallback(videoEl) {
            try {
                const w = this.diffCanvas.width;
                const h = this.diffCanvas.height;
                this.diffCtx.save();
                if (this.mirrored) {
                    this.diffCtx.translate(w, 0);
                    this.diffCtx.scale(-1, 1);
                }
                this.diffCtx.drawImage(videoEl, 0, 0, w, h);
                this.diffCtx.restore();

                const imgData = this.diffCtx.getImageData(0, 0, w, h).data;
                if (this.prevFrameData) {
                    const n = this.playerCount;
                    const layout = MULTI_LAYOUTS[n] || MULTI_LAYOUTS[1];
                    const halfW = Math.max(6, Math.floor((w / Math.min(6, Math.ceil(n / (n > 4 ? 2 : 1)))) * 0.5));
                    const halfH = n > 4 ? Math.floor(h * 0.28) : Math.floor(h * 0.45);

                    for (let s = 0; s < n; s++) {
                        const slot = layout[s];
                        const cx = Math.floor(slot.cx * w);
                        const cy = Math.floor((0.5 + slot.cyOffset) * h);
                        const x0 = Math.max(0, cx - halfW);
                        const x1 = Math.min(w, cx + halfW);
                        const y0 = Math.max(0, cy - halfH);
                        const y1 = Math.min(h, cy + halfH);
                        const midY = y0 + (y1 - y0) * 0.45;

                        let topHits = 0;
                        let sideHits = 0;
                        for (let y = y0; y < y1; y++) {
                            for (let x = x0; x < x1; x++) {
                                const idx = (y * w + x) * 4;
                                const diff = Math.abs(imgData[idx] - this.prevFrameData[idx]) +
                                             Math.abs(imgData[idx + 1] - this.prevFrameData[idx + 1]) +
                                             Math.abs(imgData[idx + 2] - this.prevFrameData[idx + 2]);
                                if (diff > 72) {
                                    if (y < midY) topHits++;
                                    else sideHits++;
                                }
                            }
                        }
                        const threshold = Math.max(8, Math.floor(30 / Math.min(6, n)));
                        this.slotActivity[s] = {
                            top: topHits > threshold,
                            side: sideHits > threshold + 2
                        };
                    }
                }
                this.prevFrameData = new Uint8ClampedArray(imgData);
            } catch (_) {}
        }

        /**
         * 每幀更新並輸出 1~4 位玩家的平滑骨架、團隊姿勢與能量狀態
         */
        update(dtSec, nowMs) {
            const count = this.playerCount;
            const layout = MULTI_LAYOUTS[count] || MULTI_LAYOUTS[1];

            if (this.demoPreset === 'auto') {
                this.autoTimer += dtSec;
                if (this.autoTimer >= 3.2) {
                    this.autoTimer = 0;
                    this.autoIndex = (this.autoIndex + 1) % AUTO_SEQUENCE.length;
                }
            }

            const hasFreshMulti =
                this.latestMultiPoses.length > 0 &&
                (this.mode === 'photo' || (this.mode === 'camera' && nowMs - this.lastMultiDetectionMs < 1500));

            const hasFreshMp =
                this.latestMpLandmarks &&
                (this.mode === 'photo' || (this.mode === 'camera' && nowMs - this.lastMpDetectionMs < 1400));

            const players = [];
            let activeCount = 0;

            for (let i = 0; i < count; i++) {
                const slotCfg = layout[i];
                let target = null;
                let extraFace = null;
                let source = this.mode;
                let isDetected = true;

                if (count > 1 && (this.mode === 'camera' || this.mode === 'photo') && hasFreshMulti && this.latestMultiPoses[i]) {
                    target = this.latestMultiPoses[i].joints;
                    extraFace = this.latestMultiPoses[i].extraFace;
                    source = 'movenet_multi';
                } else if (i === 0 && (this.mode === 'camera' || this.mode === 'photo') && hasFreshMp && count === 1) {
                    const mapped = this._mapMediaPipeLandmarks(this.latestMpLandmarks);
                    target = mapped.joints;
                    extraFace = mapped.extraFace;
                    source = 'mediapipe';
                } else if (this.mode === 'camera') {
                    // 攝影機該槽位尚未偵測到人物或處於分區感應模式：依區域動態動作回饋
                    isDetected = false;
                    source = 'slot_fallback';
                    const act = this.slotActivity[i] || { top: false, side: false };
                    const pKey = act.top ? 'hero_up' : (act.side ? 'power_spread' : 'idle');
                    const base = transformPreset(BASE_PRESETS[pKey], slotCfg.cx, slotCfg.cyOffset, slotCfg.scale);
                    target = this._applyBreathing(base, nowMs * 0.001 + i * 0.9, 0.85);
                } else if (this.mode === 'photo') {
                    source = 'photo_anchor';
                    const base = transformPreset(BASE_PRESETS.idle, slotCfg.cx, slotCfg.cyOffset, slotCfg.scale);
                    target = this._applyBreathing(base, nowMs * 0.001 + i * 0.7, 0.25);
                } else {
                    // 虛擬模特模式：支援單人與多人同框戰隊陣型
                    source = 'demo';
                    let pKey = this.demoPreset;
                    if (pKey === 'auto') {
                        pKey = AUTO_SEQUENCE[(this.autoIndex + i) % AUTO_SEQUENCE.length];
                    } else if (pKey === 'squad_mix') {
                        pKey = SQUAD_MIX_POSES[i % SQUAD_MIX_POSES.length];
                    }
                    const base = transformPreset(BASE_PRESETS[pKey] || BASE_PRESETS.idle, slotCfg.cx, slotCfg.cyOffset, slotCfg.scale);
                    target = this._applyBreathing(base, nowMs * 0.001 + i * 1.15);
                }

                // 套用使用者手動偏移與雙手拖曳（支援所有玩家槽！）
                const ov = this.manualOverrides[i];
                if (ov.offsetX !== 0 || ov.offsetY !== 0) {
                    const shifted = {};
                    for (const k of Object.keys(target)) {
                        shifted[k] = {
                            x: Math.max(0.03, Math.min(0.97, target[k].x + ov.offsetX)),
                            y: Math.max(0.04, Math.min(0.96, target[k].y + ov.offsetY))
                        };
                    }
                    target = shifted;
                }
                if (ov.leftWrist) {
                    target.leftWrist = { ...ov.leftWrist };
                    target.leftElbow = {
                        x: lerp(target.leftShoulder.x, target.leftWrist.x, 0.48) - 0.025 * slotCfg.scale,
                        y: lerp(target.leftShoulder.y, target.leftWrist.y, 0.52) + 0.025 * slotCfg.scale
                    };
                }
                if (ov.rightWrist) {
                    target.rightWrist = { ...ov.rightWrist };
                    target.rightElbow = {
                        x: lerp(target.rightShoulder.x, target.rightWrist.x, 0.48) + 0.025 * slotCfg.scale,
                        y: lerp(target.rightShoulder.y, target.rightWrist.y, 0.52) + 0.025 * slotCfg.scale
                    };
                }

                // EMA 平滑化
                const smoothFactor = (source === 'mediapipe' || source === 'movenet_multi')
                    ? Math.min(1, dtSec * 14)
                    : Math.min(1, dtSec * 8.5);
                const sj = this.slotJoints[i];
                for (const key of Object.keys(sj)) {
                    sj[key].x = lerp(sj[key].x, target[key].x, smoothFactor);
                    sj[key].y = lerp(sj[key].y, target[key].y, smoothFactor);
                }

                const pData = this._buildPlayerPoseObject(i, sj, extraFace, source, isDetected, slotCfg.scale);
                if (pData.poseId !== 'idle') activeCount++;
                players.push(pData);
            }

            // 團隊能量蓄力條計算（多人同時擺出姿勢蓄力更快速！）
            const gainBase = this.sensitivity === 3 ? 68 : this.sensitivity === 2 ? 48 : 34;
            const teamBoost = activeCount > 1 ? 1 + (activeCount - 1) * 0.35 : 1;
            if (activeCount > 0) {
                this.energy = Math.min(100, this.energy + gainBase * teamBoost * dtSec);
            } else {
                this.energy = Math.max(0, this.energy - 24 * dtSec);
            }

            if (this.energy >= 100 && nowMs - this.lastBurstTime > 3800) {
                this.lastBurstTime = nowMs;
                this.onBurstReady(players);
            }

            // 彙整團隊狀態文字
            let teamPoseLabel = players[0]?.poseLabel || POSE_LABELS.idle;
            if (count > 1) {
                if (activeCount === count) {
                    teamPoseLabel = `全隊 ${count} 人合體變身連攜！`;
                } else if (activeCount > 0) {
                    teamPoseLabel = `${activeCount} / ${count} 位英雄大招啟動中`;
                } else {
                    teamPoseLabel = `${count} 人戰隊待機中`;
                }
            }

            return {
                players,
                playerCount: count,
                activeCount,
                energy: this.energy,
                poseId: players[0]?.poseId || 'idle',
                poseLabel: teamPoseLabel
            };
        }

        _mapMediaPipeLandmarks(lm) {
            const mapPt = (idx) => {
                const p = lm[idx];
                const x = (this.mode === 'camera' && this.mirrored) ? (1 - p.x) : p.x;
                return { x, y: p.y };
            };
            const pLS = mapPt(11);
            const pRS = mapPt(12);
            const swapLR = pLS.x > pRS.x;
            const pick = (a, b) => (swapLR ? mapPt(b) : mapPt(a));
            return {
                joints: {
                    nose: mapPt(0),
                    leftShoulder: pick(11, 12),
                    rightShoulder: pick(12, 11),
                    leftElbow: pick(13, 14),
                    rightElbow: pick(14, 13),
                    leftWrist: pick(15, 16),
                    rightWrist: pick(16, 15),
                    leftHip: pick(23, 24),
                    rightHip: pick(24, 23)
                },
                extraFace: {
                    leftEye: pick(2, 5),
                    rightEye: pick(5, 2),
                    leftEar: pick(7, 8),
                    rightEar: pick(8, 7)
                }
            };
        }

        _buildPlayerPoseObject(slotIndex, j, extraFace, source, isDetected, scaleHint) {
            const shoulderMid = {
                x: (j.leftShoulder.x + j.rightShoulder.x) * 0.5,
                y: (j.leftShoulder.y + j.rightShoulder.y) * 0.5
            };
            const hipMid = {
                x: (j.leftHip.x + j.rightHip.x) * 0.5,
                y: (j.leftHip.y + j.rightHip.y) * 0.5
            };
            const torsoWidth = Math.max(0.055, dist(j.leftShoulder, j.rightShoulder));
            const torsoHeight = Math.max(0.10, dist(shoulderMid, hipMid));

            let headRadius = torsoWidth * 0.36;
            let headTilt = Math.atan2(j.rightShoulder.y - j.leftShoulder.y, j.rightShoulder.x - j.leftShoulder.x) * 0.65;
            let leftEye = { x: j.nose.x - headRadius * 0.38, y: j.nose.y - headRadius * 0.14 };
            let rightEye = { x: j.nose.x + headRadius * 0.38, y: j.nose.y - headRadius * 0.14 };

            if (extraFace && extraFace.leftEye && extraFace.rightEye) {
                const earDist = dist(extraFace.leftEar, extraFace.rightEar);
                const eyeDist = dist(extraFace.leftEye, extraFace.rightEye);
                headRadius = Math.max(torsoWidth * 0.25, Math.min(torsoWidth * 0.56, Math.max(earDist * 0.58, eyeDist * 1.15)));
                headTilt = Math.atan2(extraFace.rightEye.y - extraFace.leftEye.y, extraFace.rightEye.x - extraFace.leftEye.x);
                leftEye = extraFace.leftEye;
                rightEye = extraFace.rightEye;
            }

            const headCenter = {
                x: j.nose.x,
                y: j.nose.y - headRadius * 0.12
            };
            const chestCenter = {
                x: lerp(shoulderMid.x, hipMid.x, 0.28),
                y: lerp(shoulderMid.y, hipMid.y, 0.28)
            };
            const waistCenter = {
                x: lerp(shoulderMid.x, hipMid.x, 0.86),
                y: lerp(shoulderMid.y, hipMid.y, 0.86)
            };

            const poseId = this._classifyPose(j, headCenter, chestCenter, torsoWidth, headRadius);

            return {
                slotIndex,
                label: `P${slotIndex + 1}`,
                slotColor: PLAYER_COLORS[slotIndex % PLAYER_COLORS.length],
                scaleHint,
                joints: {
                    nose: { ...j.nose },
                    leftShoulder: { ...j.leftShoulder },
                    rightShoulder: { ...j.rightShoulder },
                    leftElbow: { ...j.leftElbow },
                    rightElbow: { ...j.rightElbow },
                    leftWrist: { ...j.leftWrist },
                    rightWrist: { ...j.rightWrist },
                    leftHip: { ...j.leftHip },
                    rightHip: { ...j.rightHip }
                },
                headCenter,
                headRadius,
                headTilt,
                leftEye,
                rightEye,
                shoulderMid,
                chestCenter,
                waistCenter,
                hipMid,
                torsoWidth,
                torsoHeight,
                poseId,
                poseLabel: POSE_LABELS[poseId] || POSE_LABELS.idle,
                source,
                isDetected
            };
        }

        _applyBreathing(preset, tSec, scale = 1) {
            const breathe = Math.sin(tSec * 2.4) * 0.0065 * scale;
            const sway = Math.cos(tSec * 1.6) * 0.0055 * scale;
            const out = {};
            for (const key of Object.keys(preset)) {
                const isUpper = key !== 'leftHip' && key !== 'rightHip';
                out[key] = {
                    x: preset[key].x + (isUpper ? sway : sway * 0.25),
                    y: preset[key].y + (isUpper ? breathe : 0)
                };
            }
            return out;
        }

        _classifyPose(j, headCenter, chestCenter, torsoWidth, headRadius) {
            const leftUp = j.leftWrist.y < headCenter.y + headRadius * 0.28;
            const rightUp = j.rightWrist.y < headCenter.y + headRadius * 0.28;
            const wristsDist = dist(j.leftWrist, j.rightWrist);
            const avgWristToChest = (dist(j.leftWrist, chestCenter) + dist(j.rightWrist, chestCenter)) * 0.5;

            if (leftUp && rightUp) return 'hands_up';
            if (leftUp !== rightUp) return 'sky_point';
            if (wristsDist < torsoWidth * 0.88 && avgWristToChest < torsoWidth * 0.85) return 'cross_chest';

            const wristsNearSide =
                wristsDist < torsoWidth * 0.78 &&
                Math.abs((j.leftWrist.x + j.rightWrist.x) * 0.5 - chestCenter.x) > torsoWidth * 0.26;
            if (wristsNearSide) return 'kame_charge';

            const horizontalSpread = Math.abs(j.rightWrist.x - j.leftWrist.x);
            if (horizontalSpread > torsoWidth * 1.85) return 'power_spread';

            return 'idle';
        }
    }

    global.MAX_PLAYERS = MAX_PLAYERS;
    global.PLAYER_COLORS = PLAYER_COLORS;
    global.POSE_LABELS = POSE_LABELS;
    global.BASE_PRESETS = BASE_PRESETS;
    global.POSE_TUTORIAL_LESSONS = POSE_TUTORIAL_LESSONS;
    global.MULTI_LAYOUTS = MULTI_LAYOUTS;
    global.transformPreset = transformPreset;
    global.PoseTracker = PoseTracker;
})(window);
