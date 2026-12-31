/**
 * Motion Transform Pose — 極簡 3D 體感變身攝影棚主控制器
 * 以自由擺拍為主（全露臉 3D 開面裝甲），比出各角色指定姿勢時驚喜觸發 3D 必殺特效！
 * 支援自由選擇攝影機、1~12人同框各自選角、8款特效字體、姿勢教學、拍照與含音效錄影。
 */
(function (global) {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        const HERO_ROSTER = global.HERO_ROSTER || [];
        const FX_FONT_CATALOG = global.FX_FONT_CATALOG || {};
        const FUN_GLOBAL_SLOGANS = global.FUN_GLOBAL_SLOGANS || [];
        const MAX_PLAYERS = global.MAX_PLAYERS || 12;
        const PLAYER_COLORS = global.PLAYER_COLORS || ['#00f0ff', '#ff2e93', '#ffbe0b', '#39ff14'];
        const POSE_TUTORIAL_LESSONS = global.POSE_TUTORIAL_LESSONS || [];
        const getHeroById = global.getHeroById;

        const el = {
            stageFrame: document.getElementById('stage-frame'),
            canvas: document.getElementById('stage-canvas'),
            video: document.getElementById('webcam-video'),
            shutterFlash: document.getElementById('shutter-flash'),
            countdownOverlay: document.getElementById('countdown-overlay'),
            countdownNumber: document.getElementById('countdown-number'),
            stageLoader: document.getElementById('stage-loader'),
            stageLoaderText: document.getElementById('stage-loader-text'),
            demoPoseStrip: document.getElementById('demo-pose-strip'),

            // 頂部極簡控制
            btnCameraToggle: document.getElementById('btn-camera-toggle'),
            cameraToggleLabel: document.getElementById('camera-toggle-label'),
            selectPlayerCount: document.getElementById('select-player-count'),
            selectCameraHeader: document.getElementById('select-camera-header'),
            btnSoundToggle: document.getElementById('btn-sound-toggle'),
            btnHelpOpen: document.getElementById('btn-help-open'),

            // 舞臺極簡浮標
            trackingStatusText: document.getElementById('tracking-status-text'),
            specialFxBadge: document.getElementById('special-fx-badge'),
            specialFxText: document.getElementById('special-fx-text'),
            recIndicator: document.getElementById('rec-indicator'),
            recTimer: document.getElementById('rec-timer'),
            btnUploadBg: document.getElementById('btn-upload-bg'),
            inputUploadBg: document.getElementById('input-upload-bg'),
            btnFlipMirror: document.getElementById('btn-flip-mirror'),
            btnFullscreen: document.getElementById('btn-fullscreen'),

            // 姿勢跟練浮層
            practiceHud: document.getElementById('practice-hud'),
            practiceTitle: document.getElementById('practice-title'),
            practiceTip: document.getElementById('practice-tip'),
            practiceProgressVal: document.getElementById('practice-progress-val'),
            practiceBarFill: document.getElementById('practice-bar-fill'),
            btnPracticeNext: document.getElementById('btn-practice-next'),
            btnPracticeStop: document.getElementById('btn-practice-stop'),
            posePerfectBanner: document.getElementById('pose-perfect-banner'),

            // 底部極簡控制列
            playerSlotsWrap: document.getElementById('player-slots-wrap'),
            playerSlotsGrid: document.getElementById('player-slots-grid'),
            btnRandomHero: document.getElementById('btn-random-hero'),
            heroGrid: document.getElementById('hero-grid'),
            heroPoseInstruction: document.getElementById('hero-pose-instruction'),

            btnTimerMode: document.getElementById('btn-timer-mode'),
            timerModeLabel: document.getElementById('timer-mode-label'),
            btnTakePhoto: document.getElementById('btn-take-photo'),
            btnRecordVideo: document.getElementById('btn-record-video'),
            recordBtnIcon: document.getElementById('record-btn-icon'),
            recordBtnLabel: document.getElementById('record-btn-label'),
            btnLatestPreview: document.getElementById('btn-latest-preview'),
            latestThumbImg: document.getElementById('latest-thumb-img'),
            btnOpenGalleryDock: document.getElementById('btn-open-gallery-dock'),
            dockGalleryCount: document.getElementById('dock-gallery-count'),

            // 抽屜元件
            drawerScrim: document.getElementById('drawer-scrim'),
            studioDrawer: document.getElementById('studio-drawer'),
            btnCloseDrawer: document.getElementById('btn-close-drawer'),

            // 姿勢教學分頁
            coachDemoCanvas: document.getElementById('coach-demo-canvas'),
            coachBadgeTag: document.getElementById('coach-badge-tag'),
            coachPoseTitle: document.getElementById('coach-pose-title'),
            coachDonePill: document.getElementById('coach-done-pill'),
            coachStepsList: document.getElementById('coach-steps-list'),
            coachBestHeroes: document.getElementById('coach-best-heroes'),
            btnStartPractice: document.getElementById('btn-start-practice'),
            btnPracticeLabel: document.getElementById('btn-practice-label'),
            btnCoachPreviewOnStage: document.getElementById('btn-coach-preview-on-stage'),
            tutorialMasteryBadge: document.getElementById('tutorial-mastery-badge'),
            tutorialLessonList: document.getElementById('tutorial-lesson-list'),

            // 文字與字體分頁
            toggleFxText: document.getElementById('toggle-fx-text'),
            inputFxText: document.getElementById('input-fx-text'),
            btnRandomSlogan: document.getElementById('btn-random-slogan'),
            quickSloganChips: document.getElementById('quick-slogan-chips'),
            sliderTextSize: document.getElementById('slider-text-size'),
            textSizeVal: document.getElementById('text-size-val'),
            toggleMascotPhoto: document.getElementById('toggle-mascot-photo'),

            // 鏡頭設定分頁
            selectCameraDrawer: document.getElementById('select-camera-drawer'),
            btnRefreshCamerasDrawer: document.getElementById('btn-refresh-cameras-drawer'),
            cameraDeviceHint: document.getElementById('camera-device-hint'),
            toggleFaceClear: document.getElementById('toggle-face-clear'),
            togglePlayerBadges: document.getElementById('toggle-player-badges'),
            toggleAutoSnap: document.getElementById('toggle-auto-snap'),
            toggleSkeleton: document.getElementById('toggle-skeleton'),
            toggleTimestamp: document.getElementById('toggle-timestamp'),
            sliderFxIntensity: document.getElementById('slider-fx-intensity'),
            fxIntensityVal: document.getElementById('fx-intensity-val'),
            sliderVolume: document.getElementById('slider-volume'),
            volumeVal: document.getElementById('volume-val'),
            btnTriggerBurst: document.getElementById('btn-trigger-burst'),
            btnResetPositions: document.getElementById('btn-reset-positions'),

            // Modal 與吉祥物
            galleryModal: document.getElementById('gallery-modal'),
            galleryGrid: document.getElementById('gallery-grid'),
            galleryEmpty: document.getElementById('gallery-empty'),
            btnClearGallery: document.getElementById('btn-clear-gallery'),
            btnCloseGallery: document.getElementById('btn-close-gallery'),

            lightboxModal: document.getElementById('lightbox-modal'),
            lightboxLabel: document.getElementById('lightbox-label'),
            lightboxMediaWrap: document.getElementById('lightbox-media-wrap'),
            btnCloseLightbox: document.getElementById('btn-close-lightbox'),
            btnLightboxDownload: document.getElementById('btn-lightbox-download'),
            btnLightboxDelete: document.getElementById('btn-lightbox-delete'),

            helpModal: document.getElementById('help-modal'),
            btnCloseHelp: document.getElementById('btn-close-help'),
            btnHelpOk: document.getElementById('btn-help-ok'),
            toastContainer: document.getElementById('toast-container'),
            mascotWidget: document.getElementById('mascot-widget')
        };

        const audio = new global.TransformAudioEngine();
        const mascot = new global.MascotController(el.mascotWidget);
        const renderer = new global.TransformEffectsRenderer(el.canvas);
        const coachRenderer = new global.PoseCoachDemoRenderer(el.coachDemoCanvas);

        const state = {
            playerCount: 1,
            editingSlot: 0,
            playerHeroes: [
                'ironman', 'sailormoon', 'superman', 'kong',
                'saiyan', 'ninja', 'rider', 'chilltiger',
                'superman', 'sailormoon', 'ironman', 'kong'
            ],
            showPlayerBadges: true,
            faceClearMode: true,

            mode: 'demo',
            facingMode: 'user',
            selectedCameraId: '',
            videoDevices: [],
            mirrored: true,
            showSkeleton: false,
            uploadedPhoto: null,
            cameraStream: null,

            drawerOpen: false,
            activeDrawerTab: 'text',

            selectedLessonIdx: 0,
            isPracticing: false,
            practiceProgress: 0,
            practiceCooldownMs: 0,
            completedLessons: new Set(),

            // 指定姿勢觸發特效狀態追蹤（避免重複播音）
            wasSpecialTriggered: false,
            lastSpecialSfxMs: 0,

            // 特效文字與相框（預設純淨無框、簡潔清爽）
            showFxText: true,
            fxText: 'I AM IRON HERO!',
            fxTextFont: 'sans',
            fxTextStyle: 'comic',
            fxTextSize: 96,
            userEditedText: false,
            showMascotPhoto: true,
            frameStyle: 'none',
            showSpeedlines: true,
            showParticles: true,
            showAura: true,
            showTimestamp: false,
            fxIntensity: 1.0,
            colorFilter: 'normal',

            timerSeconds: 0,
            autoPoseSnap: false,
            isCountingDown: false,
            lastAutoSnapMs: 0,
            isRecording: false,
            mediaRecorder: null,
            recordedChunks: [],
            recStartMs: 0,
            recInterval: null,

            gallery: [],
            activeLightboxId: null,
            latestPoseData: null
        };

        const tracker = new global.PoseTracker({
            onStatusChange: (label) => {
                el.trackingStatusText.textContent = label;
            },
            onBurstReady: () => {
                if (state.autoPoseSnap && !state.isCountingDown && performance.now() - state.lastAutoSnapMs > 5500) {
                    state.lastAutoSnapMs = performance.now();
                    showToast('指定姿勢達標！自動倒數拍照！', 'fa-solid fa-camera');
                    startPhotoCapture(3);
                }
            }
        });

        function getEditingHero() {
            return getHeroById(state.playerHeroes[state.editingSlot] || 'ironman');
        }

        /* ==================================================================
           1. 抽屜控制
           ================================================================== */
        function openDrawer(tabName) {
            if (tabName) switchDrawerTab(tabName);
            state.drawerOpen = true;
            el.studioDrawer.classList.add('is-open');
            el.studioDrawer.setAttribute('aria-hidden', 'false');
            el.drawerScrim.classList.remove('hidden');
            updateDrawerTriggerHighlight();
        }

        function closeDrawer() {
            state.drawerOpen = false;
            el.studioDrawer.classList.remove('is-open');
            el.studioDrawer.setAttribute('aria-hidden', 'true');
            el.drawerScrim.classList.add('hidden');
            updateDrawerTriggerHighlight();
        }

        function switchDrawerTab(tabName) {
            state.activeDrawerTab = tabName;
            document.querySelectorAll('.drawer-tab').forEach((t) => {
                const active = t.dataset.tab === tabName;
                t.classList.toggle('is-active', active);
                t.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            document.querySelectorAll('.tab-content').forEach((pane) => {
                pane.classList.toggle('is-active', pane.id === `tab-panel-${tabName}`);
            });
            updateDrawerTriggerHighlight();
        }

        function updateDrawerTriggerHighlight() {
            document.querySelectorAll('[data-open-drawer]').forEach((btn) => {
                const target = btn.dataset.openDrawer;
                const active = state.drawerOpen && (target === state.activeDrawerTab || (target === 'tutorial' && state.activeDrawerTab === 'studio'));
                btn.classList.toggle('is-active', active);
            });
        }

        /* ==================================================================
           2. 1~12 人人數與獨立選角
           ================================================================== */
        function setPlayerCount(count, notify = true) {
            const next = Math.max(1, Math.min(MAX_PLAYERS, Number(count) || 1));
            state.playerCount = next;
            if (state.editingSlot >= next) state.editingSlot = 0;
            tracker.setPlayerCount(next);

            if (el.selectPlayerCount) el.selectPlayerCount.value = String(next);
            document.querySelectorAll('[data-quick-count]').forEach((btn) => {
                btn.classList.toggle('is-active', Number(btn.dataset.quickCount) === next);
            });

            el.playerSlotsWrap.classList.toggle('hidden', next === 1);

            if (!state.userEditedText) {
                state.fxText = next >= 8
                    ? `${next}人英雄大合照！`
                    : next > 1
                        ? `${next}人英雄同框合影！`
                        : getHeroById(state.playerHeroes[0]).defaultSlogan;
                el.inputFxText.value = state.fxText;
            }

            renderPlayerSlots();
            syncHeroSelectionUI();
            updateModeUI();

            if (notify) {
                showToast(
                    next === 1 ? '已切換為 1人獨秀' : `已切換為 ${next}人同框！點 P1～P${next} 各自換裝`,
                    'fa-solid fa-people-group'
                );
            }
        }

        function renderPlayerSlots() {
            el.playerSlotsGrid.innerHTML = '';
            for (let i = 0; i < state.playerCount; i++) {
                const hero = getHeroById(state.playerHeroes[i]);
                const slotColor = PLAYER_COLORS[i % PLAYER_COLORS.length];
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `player-slot-btn${i === state.editingSlot ? ' is-editing' : ''}`;
                btn.dataset.slotIndex = String(i);
                btn.style.setProperty('--slot-color', slotColor);
                btn.style.setProperty('--slot-hero-color', hero.primary);
                btn.innerHTML = `
                    <span class="slot-p-badge">P${i + 1}</span>
                    <span class="slot-hero-name"><i class="${hero.icon}"></i><span>${hero.name}</span></span>
                `;
                btn.addEventListener('click', () => selectEditingSlot(i));
                el.playerSlotsGrid.appendChild(btn);
            }
        }

        function selectEditingSlot(slotIndex) {
            state.editingSlot = Math.max(0, Math.min(state.playerCount - 1, slotIndex));
            renderPlayerSlots();
            syncHeroSelectionUI();
        }

        function renderHeroGrid() {
            el.heroGrid.innerHTML = '';
            HERO_ROSTER.forEach((hero) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'hero-card';
                btn.dataset.heroId = hero.id;
                btn.setAttribute('role', 'radio');
                btn.title = `${hero.name} · ${hero.sub}`;
                btn.style.setProperty('--card-color', hero.primary);
                btn.style.setProperty('--card-color-2', hero.secondary);
                btn.innerHTML = `
                    <span class="hero-card-icon"><i class="${hero.icon}"></i></span>
                    <span class="hero-card-name">${hero.name}</span>
                `;
                btn.addEventListener('click', () => assignHeroToEditingSlot(hero.id, true));
                el.heroGrid.appendChild(btn);
            });
        }

        function assignHeroToEditingSlot(heroId, notify = true) {
            const hero = getHeroById(heroId);
            const slot = state.editingSlot;
            state.playerHeroes[slot] = hero.id;

            renderPlayerSlots();
            syncHeroSelectionUI();

            if (!state.userEditedText && state.playerCount === 1) {
                state.fxText = hero.defaultSlogan;
                el.inputFxText.value = hero.defaultSlogan;
            }

            if (notify) {
                audio.playHeroTransform(hero.id);
                mascot.triggerExcitement(850);
                const prefix = state.playerCount > 1 ? `P${slot + 1} 穿戴：` : '穿戴 3D 裝甲：';
                showToast(`${prefix}${hero.name}`, hero.icon);
            }
        }

        function syncHeroSelectionUI() {
            const hero = getEditingHero();
            document.body.dataset.hero = hero.id;
            el.heroPoseInstruction.textContent = state.playerCount > 1
                ? `正在調整 P${state.editingSlot + 1}（${hero.name}）— ${hero.instruction}`
                : hero.instruction;

            el.heroGrid.querySelectorAll('.hero-card').forEach((card) => {
                const selected = card.dataset.heroId === hero.id;
                card.classList.toggle('is-selected', selected);
                card.setAttribute('aria-checked', selected ? 'true' : 'false');
            });

            renderQuickSlogans(hero);
        }

        function renderQuickSlogans(hero) {
            el.quickSloganChips.innerHTML = '';
            const list = state.playerCount > 1
                ? [`${state.playerCount}人英雄大合照！`, '全隊 3D 變身合影！', ...hero.slogans.slice(0, 2)]
                : hero.slogans;
            list.forEach((line) => {
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'slogan-chip';
                chip.textContent = line;
                chip.addEventListener('click', () => {
                    state.fxText = line;
                    state.userEditedText = true;
                    el.inputFxText.value = line;
                });
                el.quickSloganChips.appendChild(chip);
            });
        }

        function triggerTeamBurst(playSound = true) {
            const players = state.latestPoseData?.players || [];
            if (players.length > 0) {
                players.forEach((p, idx) => {
                    renderer.triggerBurst(state.playerHeroes[idx] || 'ironman', p.chestCenter);
                });
            } else {
                renderer.triggerBurst(state.playerHeroes[0], { x: 0.5, y: 0.45 });
            }
            mascot.triggerExcitement(1050);
            if (playSound) audio.playHeroTransform(getEditingHero().id);
        }

        /* ==================================================================
           3. 姿勢教學與舞臺跟練
           ================================================================== */
        function renderTutorialList() {
            el.tutorialLessonList.innerHTML = '';
            POSE_TUTORIAL_LESSONS.forEach((lesson, idx) => {
                const done = state.completedLessons.has(lesson.id);
                const selected = idx === state.selectedLessonIdx;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `lesson-item-btn${selected ? ' is-selected' : ''}${done ? ' is-done' : ''}${lesson.requireMultiplayer ? ' is-multi' : ''}`;
                btn.innerHTML = `
                    <span class="lesson-icon"><i class="${lesson.icon}"></i></span>
                    <span class="lesson-text">
                        <span class="lesson-name">${lesson.title}</span>
                        <span class="lesson-sub">${lesson.shortSub}</span>
                    </span>
                    <span class="lesson-check"><i class="fa-solid ${done ? 'fa-circle-check' : 'fa-chevron-right'}"></i></span>
                `;
                btn.addEventListener('click', () => selectTutorialLesson(idx, false));
                el.tutorialLessonList.appendChild(btn);
            });
            el.tutorialMasteryBadge.textContent = `${state.completedLessons.size} / ${POSE_TUTORIAL_LESSONS.length} 已達標`;
        }

        function selectTutorialLesson(idx, autoStartPractice = false) {
            state.selectedLessonIdx = (idx + POSE_TUTORIAL_LESSONS.length) % POSE_TUTORIAL_LESSONS.length;
            const lesson = POSE_TUTORIAL_LESSONS[state.selectedLessonIdx];
            if (!lesson) return;

            const done = state.completedLessons.has(lesson.id);
            el.coachPoseTitle.textContent = lesson.title;
            el.coachDonePill.classList.toggle('hidden', !done);
            el.coachBestHeroes.textContent = lesson.bestHeroes;
            el.coachBadgeTag.innerHTML = lesson.requireMultiplayer
                ? '<i class="fa-solid fa-people-group"></i><span>多人合體</span>'
                : '<i class="fa-solid fa-graduation-cap"></i><span>動作示範</span>';

            el.coachStepsList.innerHTML = '';
            lesson.steps.forEach((step) => {
                const li = document.createElement('li');
                li.textContent = step;
                el.coachStepsList.appendChild(li);
            });

            renderTutorialList();
            if (state.isPracticing || autoStartPractice) startPracticeLesson(state.selectedLessonIdx);
        }

        function startPracticeLesson(idx = state.selectedLessonIdx) {
            audio.ensureContext();
            state.selectedLessonIdx = (idx + POSE_TUTORIAL_LESSONS.length) % POSE_TUTORIAL_LESSONS.length;
            const lesson = POSE_TUTORIAL_LESSONS[state.selectedLessonIdx];
            if (!lesson) return;

            if (lesson.requireMultiplayer && state.playerCount < 2) setPlayerCount(2, false);

            state.isPracticing = true;
            state.practiceProgress = 0;
            state.practiceCooldownMs = 0;

            el.practiceTitle.textContent = lesson.title;
            el.practiceTip.textContent = lesson.tip;
            el.practiceProgressVal.textContent = '0%';
            el.practiceBarFill.style.width = '0%';
            el.practiceHud.classList.remove('hidden');

            el.btnStartPractice.classList.add('is-practicing');
            el.btnPracticeLabel.textContent = '結束跟練';
            if (window.innerWidth <= 960) closeDrawer();
            showToast(`開始跟練：${lesson.title}`, 'fa-solid fa-bullseye');
        }

        function stopPracticeLesson() {
            state.isPracticing = false;
            state.practiceProgress = 0;
            el.practiceHud.classList.add('hidden');
            el.btnStartPractice.classList.remove('is-practicing');
            el.btnPracticeLabel.textContent = '啟動舞臺跟練';
        }

        function previewLessonOnStage() {
            audio.ensureContext();
            const lesson = POSE_TUTORIAL_LESSONS[state.selectedLessonIdx];
            if (!lesson) return;

            if (lesson.requireMultiplayer && state.playerCount < 2) setPlayerCount(3, false);
            if (state.mode !== 'demo') switchToDemoMode(false);
            setDemoPresetUI(lesson.demoPreset);
            if (window.innerWidth <= 960) closeDrawer();
        }

        function updatePracticeEvaluation(dtSec, nowMs, poseData) {
            if (!state.isPracticing) return;
            const lesson = POSE_TUTORIAL_LESSONS[state.selectedLessonIdx];
            if (!lesson || nowMs < state.practiceCooldownMs) return;

            const matched = lesson.targetPoseId === 'any_active_team'
                ? (state.playerCount >= 2 && poseData.activeCount >= 2)
                : poseData.players.some((p) => p.poseId === lesson.targetPoseId);

            if (matched) state.practiceProgress = Math.min(100, state.practiceProgress + 92 * dtSec);
            else state.practiceProgress = Math.max(0, state.practiceProgress - 45 * dtSec);

            const pct = Math.round(state.practiceProgress);
            el.practiceProgressVal.textContent = `${pct}%`;
            el.practiceBarFill.style.width = `${pct}%`;

            if (state.practiceProgress >= 100) {
                state.practiceProgress = 0;
                state.practiceCooldownMs = nowMs + 2200;
                state.completedLessons.add(lesson.id);

                el.posePerfectBanner.classList.remove('hidden');
                el.posePerfectBanner.style.animation = 'none';
                void el.posePerfectBanner.offsetWidth;
                el.posePerfectBanner.style.animation = '';
                setTimeout(() => el.posePerfectBanner.classList.add('hidden'), 1450);

                triggerTeamBurst(true);
                selectTutorialLesson(state.selectedLessonIdx, false);
            }
        }

        function setDemoPresetUI(presetName) {
            tracker.setDemoPreset(presetName);
            document.querySelectorAll('[data-demo-pose]').forEach((b) => {
                b.classList.toggle('is-active', b.dataset.demoPose === presetName);
            });
        }

        /* ==================================================================
           4. 攝影機選擇與鏡頭切換
           ================================================================== */
        async function refreshCameraDevices(notify = false) {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') {
                populateCameraSelects([]);
                return [];
            }
            try {
                const all = await navigator.mediaDevices.enumerateDevices();
                const cams = all.filter((d) => d.kind === 'videoinput');
                state.videoDevices = cams;
                populateCameraSelects(cams);
                if (notify) {
                    showToast(
                        cams.length > 0 ? `已偵測到 ${cams.length} 臺攝影機裝置` : '未偵測到實體攝影機',
                        'fa-solid fa-camera',
                        cams.length === 0
                    );
                }
                return cams;
            } catch (_) {
                populateCameraSelects([]);
                return [];
            }
        }

        function populateCameraSelects(cams) {
            [el.selectCameraHeader, el.selectCameraDrawer].filter(Boolean).forEach((selectEl) => {
                selectEl.innerHTML = '';
                const def = document.createElement('option');
                def.value = '';
                def.textContent = cams.length > 0 ? `預設鏡頭 (${cams.length}臺)` : '自動鏡頭';
                selectEl.appendChild(def);

                cams.forEach((cam, idx) => {
                    const opt = document.createElement('option');
                    opt.value = cam.deviceId || `cam_index_${idx}`;
                    opt.textContent = (cam.label || '').trim() || `攝影機 ${idx + 1}`;
                    selectEl.appendChild(opt);
                });

                if (state.selectedCameraId && Array.from(selectEl.options).some((o) => o.value === state.selectedCameraId)) {
                    selectEl.value = state.selectedCameraId;
                } else {
                    selectEl.value = '';
                }
            });

            if (el.cameraDeviceHint) {
                el.cameraDeviceHint.textContent = cams.length > 0
                    ? `已偵測到 ${cams.length} 臺攝影機，隨時點選切換鏡頭。`
                    : '接上鏡頭後點「重新偵測」即可選擇裝置。';
            }
        }

        async function startCamera(options = {}) {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                showToast('此環境不支援攝影機，可使用虛擬模特或照片合成', 'fa-solid fa-triangle-exclamation', true);
                return;
            }

            const targetDeviceId = options.deviceId !== undefined ? options.deviceId : state.selectedCameraId;
            const targetFacing = options.facingMode || state.facingMode;

            el.stageLoader.classList.remove('hidden');
            el.stageLoaderText.textContent = '正在開啟攝影機與 3D 裝甲追蹤...';
            stopCameraStreamOnly();

            const makeConstraints = (useExact) => {
                const video = { width: { ideal: 1280 }, height: { ideal: 720 } };
                if (useExact && targetDeviceId && !targetDeviceId.startsWith('cam_index_')) {
                    video.deviceId = { exact: targetDeviceId };
                } else {
                    video.facingMode = targetFacing;
                }
                return { video, audio: false };
            };

            try {
                let stream;
                try {
                    stream = await navigator.mediaDevices.getUserMedia(makeConstraints(Boolean(targetDeviceId)));
                } catch (_) {
                    stream = await navigator.mediaDevices.getUserMedia(makeConstraints(false));
                }

                state.cameraStream = stream;
                state.facingMode = targetFacing;
                el.video.srcObject = stream;
                await el.video.play();

                const track = stream.getVideoTracks()[0];
                const settings = track?.getSettings?.() || {};
                if (settings.deviceId) state.selectedCameraId = settings.deviceId;
                await refreshCameraDevices(false);

                state.mode = 'camera';
                tracker.setMode('camera');
                updateModeUI();
                showToast(`已開啟鏡頭${track?.label ? `（${track.label}）` : ''}！自由擺拍吧！`, 'fa-solid fa-video');
            } catch (_) {
                showToast('無法開啟攝影機，維持虛擬模特體驗', 'fa-solid fa-circle-exclamation', true);
                switchToDemoMode(false);
            } finally {
                el.stageLoader.classList.add('hidden');
            }
        }

        function stopCameraStreamOnly() {
            if (state.cameraStream) {
                state.cameraStream.getTracks().forEach((t) => t.stop());
                state.cameraStream = null;
            }
            el.video.srcObject = null;
        }

        function switchToDemoMode(notify = true) {
            stopCameraStreamOnly();
            state.mode = 'demo';
            tracker.setMode('demo');
            updateModeUI();
            if (notify) showToast('已切回 3D 虛擬模特示範', 'fa-solid fa-cube');
        }

        function updateModeUI() {
            const isCam = state.mode === 'camera';
            const isPhoto = state.mode === 'photo';
            const tag3D = renderer.is3DActive ? '3D ' : '';

            el.btnCameraToggle.classList.toggle('is-active', isCam);
            el.cameraToggleLabel.textContent = isCam ? '關閉鏡頭' : '開啟鏡頭';
            el.btnUploadBg.classList.toggle('is-active', isPhoto);
            el.demoPoseStrip.classList.toggle('hidden', isCam);

            if (isCam) {
                el.trackingStatusText.textContent = `${tag3D}LIVE${state.playerCount > 1 ? ` · ${state.playerCount}人` : ''}`;
            } else if (isPhoto) {
                el.trackingStatusText.textContent = `${tag3D}照片合成`;
            } else {
                el.trackingStatusText.textContent = `${tag3D}示範${state.playerCount > 1 ? ` · ${state.playerCount}人` : ''}`;
            }
        }

        /* ==================================================================
           5. 畫布拖曳（文字 / 吉祥物 / 任一玩家雙手與站位）
           ================================================================== */
        let canvasDrag = null;

        function getCanvasPoint(e) {
            const rect = el.canvas.getBoundingClientRect();
            const nx = Math.max(0.03, Math.min(0.97, (e.clientX - rect.left) / rect.width));
            const ny = Math.max(0.04, Math.min(0.96, (e.clientY - rect.top) / rect.height));
            return { nx, ny, px: nx * el.canvas.width, py: ny * el.canvas.height };
        }

        function hitBox(px, py, box, pad = 16) {
            return box && px >= box.x - pad && px <= box.x + box.w + pad && py >= box.y - pad && py <= box.y + box.h + pad;
        }

        el.canvas.addEventListener('pointerdown', (e) => {
            audio.ensureContext();
            const pt = getCanvasPoint(e);

            if (hitBox(pt.px, pt.py, renderer.lastTextBounds, 18)) {
                canvasDrag = { kind: 'text' };
            } else if (hitBox(pt.px, pt.py, renderer.lastMascotBounds, 14)) {
                canvasDrag = { kind: 'mascot' };
            } else if (state.mode !== 'camera' && state.latestPoseData?.players) {
                let bestHand = null;
                let bestHandDist = 66;
                state.latestPoseData.players.forEach((p, idx) => {
                    const dL = Math.hypot((p.joints.leftWrist.x - pt.nx) * el.canvas.width, (p.joints.leftWrist.y - pt.ny) * el.canvas.height);
                    const dR = Math.hypot((p.joints.rightWrist.x - pt.nx) * el.canvas.width, (p.joints.rightWrist.y - pt.ny) * el.canvas.height);
                    if (dL < bestHandDist) { bestHandDist = dL; bestHand = { kind: 'hand', slotIndex: idx, side: 'left' }; }
                    if (dR < bestHandDist) { bestHandDist = dR; bestHand = { kind: 'hand', slotIndex: idx, side: 'right' }; }
                });
                if (bestHand) {
                    canvasDrag = bestHand;
                    if (state.playerCount > 1) selectEditingSlot(bestHand.slotIndex);
                } else {
                    let bestBody = null;
                    let bestBodyDist = 110;
                    state.latestPoseData.players.forEach((p, idx) => {
                        const d = Math.min(
                            Math.hypot((p.chestCenter.x - pt.nx) * el.canvas.width, (p.chestCenter.y - pt.ny) * el.canvas.height),
                            Math.hypot((p.headCenter.x - pt.nx) * el.canvas.width, (p.headCenter.y - pt.ny) * el.canvas.height)
                        );
                        if (d < bestBodyDist) { bestBodyDist = d; bestBody = { kind: 'body', slotIndex: idx, lastNx: pt.nx, lastNy: pt.ny }; }
                    });
                    if (bestBody) {
                        canvasDrag = bestBody;
                        if (state.playerCount > 1) selectEditingSlot(bestBody.slotIndex);
                    }
                }
            }

            if (canvasDrag) {
                el.canvas.classList.add('is-dragging-canvas');
                try { el.canvas.setPointerCapture(e.pointerId); } catch (_) {}
            }
        });

        el.canvas.addEventListener('pointermove', (e) => {
            if (!canvasDrag) return;
            const pt = getCanvasPoint(e);
            if (canvasDrag.kind === 'text') { renderer.textPos.x = pt.nx; renderer.textPos.y = pt.ny; }
            else if (canvasDrag.kind === 'mascot') { renderer.mascotPos.x = pt.nx; renderer.mascotPos.y = pt.ny; }
            else if (canvasDrag.kind === 'hand') { tracker.setManualHand(canvasDrag.slotIndex, canvasDrag.side, pt.nx, pt.ny); }
            else if (canvasDrag.kind === 'body') {
                tracker.setManualPlayerOffset(canvasDrag.slotIndex, pt.nx - canvasDrag.lastNx, pt.ny - canvasDrag.lastNy);
                canvasDrag.lastNx = pt.nx;
                canvasDrag.lastNy = pt.ny;
            }
        });

        function endDrag(e) {
            if (!canvasDrag) return;
            canvasDrag = null;
            el.canvas.classList.remove('is-dragging-canvas');
            try { el.canvas.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        el.canvas.addEventListener('pointerup', endDrag);
        el.canvas.addEventListener('pointercancel', endDrag);

        /* ==================================================================
           6. 拍照、錄影與作品藝廊
           ================================================================== */
        function getSquadSummaryTitle() {
            if (state.playerCount === 1) return getHeroById(state.playerHeroes[0]).name;
            if (state.playerCount > 4) return `${state.playerCount}人 3D 大合照`;
            return `${state.playerCount}人 3D 合影`;
        }

        function startPhotoCapture(overrideSec = null) {
            if (state.isCountingDown) return;
            audio.ensureContext();
            const sec = overrideSec !== null ? overrideSec : state.timerSeconds;
            if (sec <= 0) { capturePhotoNow(); return; }

            state.isCountingDown = true;
            let remain = sec;
            el.countdownNumber.textContent = String(remain);
            el.countdownOverlay.classList.remove('hidden');
            audio.playTick(false);

            const id = setInterval(() => {
                remain -= 1;
                if (remain > 0) {
                    el.countdownNumber.textContent = String(remain);
                    audio.playTick(remain === 1);
                } else {
                    clearInterval(id);
                    el.countdownOverlay.classList.add('hidden');
                    state.isCountingDown = false;
                    capturePhotoNow();
                }
            }, 1000);
        }

        function capturePhotoNow() {
            audio.playShutter();
            mascot.triggerExcitement(1050);
            el.shutterFlash.classList.remove('is-flashing');
            void el.shutterFlash.offsetWidth;
            el.shutterFlash.classList.add('is-flashing');

            const dataUrl = el.canvas.toDataURL('image/png');
            const title = getSquadSummaryTitle();
            addToGallery({
                id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                type: 'photo',
                url: dataUrl,
                thumbUrl: dataUrl,
                heroName: title,
                ext: 'png',
                timeText: formatTimeShort(new Date())
            });
            showToast(`已拍下「${title}」`, 'fa-solid fa-camera');
        }

        function toggleVideoRecording() {
            audio.ensureContext();
            if (state.isRecording) stopVideoRecording();
            else startVideoRecording();
        }

        function startVideoRecording() {
            if (typeof global.MediaRecorder === 'undefined' || typeof el.canvas.captureStream !== 'function') {
                showToast('此瀏覽器不支援畫布錄影', 'fa-solid fa-triangle-exclamation', true);
                return;
            }
            const stream = el.canvas.captureStream(30);
            const tracks = [...stream.getVideoTracks()];
            const aTrack = audio.getRecordingAudioTrack();
            if (aTrack) tracks.push(aTrack);
            const combined = new MediaStream(tracks);

            const candidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
            let mime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

            try {
                state.recordedChunks = [];
                const recorder = mime
                    ? new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 4500000 })
                    : new MediaRecorder(combined);

                const coverThumb = el.canvas.toDataURL('image/jpeg', 0.78);
                const startTitle = getSquadSummaryTitle();

                recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) state.recordedChunks.push(e.data); };
                recorder.onstop = () => {
                    const realMime = recorder.mimeType || mime || 'video/webm';
                    const url = URL.createObjectURL(new Blob(state.recordedChunks, { type: realMime }));
                    addToGallery({
                        id: `video_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                        type: 'video',
                        url,
                        thumbUrl: coverThumb,
                        heroName: `${startTitle} 短片`,
                        ext: realMime.includes('mp4') ? 'mp4' : 'webm',
                        timeText: formatTimeShort(new Date())
                    });
                    showToast('短片已存入相簿！', 'fa-solid fa-film');
                };

                recorder.start(250);
                state.mediaRecorder = recorder;
                state.isRecording = true;
                state.recStartMs = Date.now();
                audio.playRecordCue(true);
                updateRecordingUI(true);

                state.recInterval = setInterval(() => {
                    const sec = Math.floor((Date.now() - state.recStartMs) / 1000);
                    el.recTimer.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
                }, 250);
            } catch (_) {
                showToast('啟動錄影失敗', 'fa-solid fa-circle-exclamation', true);
            }
        }

        function stopVideoRecording() {
            if (!state.isRecording) return;
            state.isRecording = false;
            if (state.recInterval) { clearInterval(state.recInterval); state.recInterval = null; }
            audio.playRecordCue(false);
            updateRecordingUI(false);
            if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') state.mediaRecorder.stop();
        }

        function updateRecordingUI(rec) {
            el.stageFrame.classList.toggle('is-recording', rec);
            el.recIndicator.classList.toggle('hidden', !rec);
            el.btnRecordVideo.classList.toggle('is-recording', rec);
            el.recordBtnLabel.textContent = rec ? '停止' : '錄影';
            el.recordBtnIcon.className = rec ? 'fa-solid fa-stop' : 'fa-solid fa-video';
            if (!rec) el.recTimer.textContent = '00:00';
        }

        function addToGallery(item) { state.gallery.unshift(item); refreshGalleryUI(); }

        function removeFromGallery(id) {
            const idx = state.gallery.findIndex((x) => x.id === id);
            if (idx === -1) return;
            const [removed] = state.gallery.splice(idx, 1);
            if (removed?.type === 'video' && removed.url.startsWith('blob:')) URL.revokeObjectURL(removed.url);
            refreshGalleryUI();
        }

        function downloadGalleryItem(item) {
            const a = document.createElement('a');
            a.href = item.url;
            a.download = `MotionTransformPose_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.${item.ext}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        }

        function refreshGalleryUI() {
            const count = state.gallery.length;
            el.dockGalleryCount.textContent = String(count);
            el.btnClearGallery.classList.toggle('hidden', count === 0);
            el.galleryEmpty.classList.toggle('hidden', count > 0);

            if (count > 0) {
                el.latestThumbImg.src = state.gallery[0].thumbUrl;
                el.btnLatestPreview.classList.remove('hidden');
            } else {
                el.btnLatestPreview.classList.add('hidden');
            }

            el.galleryGrid.innerHTML = '';
            state.gallery.forEach((item) => {
                const card = document.createElement('article');
                card.className = 'gallery-item';
                const isVid = item.type === 'video';
                card.innerHTML = `
                    <div class="gallery-thumb-wrap">
                        <img src="${item.thumbUrl}" alt="${item.heroName}">
                        <span class="gallery-type-pill ${isVid ? 'is-video' : 'is-photo'}">
                            <i class="fa-solid ${isVid ? 'fa-film' : 'fa-image'}"></i><span>${isVid ? '影片' : '照片'}</span>
                        </span>
                    </div>
                    <div class="gallery-meta">
                        <div class="gallery-meta-text">
                            <div class="gallery-hero-name">${item.heroName}</div>
                            <div class="gallery-time">${item.timeText}</div>
                        </div>
                        <div class="gallery-item-actions">
                            <button type="button" class="gallery-icon-btn btn-dl" title="下載"><i class="fa-solid fa-download"></i></button>
                            <button type="button" class="gallery-icon-btn btn-del" title="刪除"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                `;
                card.querySelector('.gallery-thumb-wrap').addEventListener('click', () => openLightbox(item.id));
                card.querySelector('.btn-dl').addEventListener('click', () => downloadGalleryItem(item));
                card.querySelector('.btn-del').addEventListener('click', () => removeFromGallery(item.id));
                el.galleryGrid.appendChild(card);
            });
        }

        function openLightbox(id) {
            const item = state.gallery.find((x) => x.id === id);
            if (!item) return;
            state.activeLightboxId = id;
            el.lightboxLabel.textContent = `${item.heroName} (${item.timeText})`;
            el.lightboxMediaWrap.innerHTML = '';
            if (item.type === 'video') {
                const vid = document.createElement('video');
                vid.src = item.url; vid.controls = true; vid.autoplay = true; vid.loop = true; vid.playsInline = true;
                el.lightboxMediaWrap.appendChild(vid);
            } else {
                const img = document.createElement('img');
                img.src = item.url; img.alt = item.heroName;
                el.lightboxMediaWrap.appendChild(img);
            }
            el.lightboxModal.classList.remove('hidden');
        }

        function closeLightbox() {
            el.lightboxModal.classList.add('hidden');
            el.lightboxMediaWrap.innerHTML = '';
            state.activeLightboxId = null;
        }

        /* ==================================================================
           7. 事件綁定
           ================================================================== */
        el.selectPlayerCount?.addEventListener('change', (e) => { audio.ensureContext(); setPlayerCount(Number(e.target.value), true); });
        document.querySelectorAll('[data-quick-count]').forEach((btn) => {
            btn.addEventListener('click', () => { audio.ensureContext(); setPlayerCount(Number(btn.dataset.quickCount), true); });
        });

        function onCameraSelect(deviceId) {
            audio.ensureContext();
            state.selectedCameraId = deviceId;
            if (el.selectCameraHeader) el.selectCameraHeader.value = deviceId;
            if (el.selectCameraDrawer) el.selectCameraDrawer.value = deviceId;
            startCamera({ deviceId });
        }
        el.selectCameraHeader?.addEventListener('change', (e) => onCameraSelect(e.target.value));
        el.selectCameraDrawer?.addEventListener('change', (e) => onCameraSelect(e.target.value));
        el.btnRefreshCamerasDrawer?.addEventListener('click', () => refreshCameraDevices(true));
        navigator.mediaDevices?.addEventListener?.('devicechange', () => refreshCameraDevices(false));

        el.btnCameraToggle.addEventListener('click', () => {
            audio.ensureContext();
            if (state.mode === 'camera') switchToDemoMode(true);
            else startCamera({ deviceId: state.selectedCameraId, facingMode: state.facingMode });
        });

        el.btnSoundToggle.addEventListener('click', () => {
            audio.ensureContext();
            const nextMuted = !audio.muted;
            audio.setMuted(nextMuted);
            el.btnSoundToggle.classList.toggle('is-muted', nextMuted);
            el.btnSoundToggle.querySelector('i').className = nextMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
        });

        el.btnRandomHero?.addEventListener('click', () => {
            audio.ensureContext();
            const shuffled = [...HERO_ROSTER].sort(() => Math.random() - 0.5);
            for (let i = 0; i < state.playerCount; i++) state.playerHeroes[i] = shuffled[i % shuffled.length].id;
            renderPlayerSlots();
            syncHeroSelectionUI();
            triggerTeamBurst(true);
            showToast(`全隊 ${state.playerCount} 人隨機 3D 換裝完成！`, 'fa-solid fa-shuffle');
        });

        // 抽屜開合與分頁
        document.querySelectorAll('[data-open-drawer]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.openDrawer;
                if (state.drawerOpen && state.activeDrawerTab === tab) closeDrawer();
                else openDrawer(tab);
            });
        });
        document.querySelectorAll('.drawer-tab').forEach((t) => t.addEventListener('click', () => switchDrawerTab(t.dataset.tab)));
        el.btnCloseDrawer.addEventListener('click', closeDrawer);
        el.drawerScrim.addEventListener('click', closeDrawer);

        // 姿勢教學
        el.btnStartPractice.addEventListener('click', () => state.isPracticing ? stopPracticeLesson() : startPracticeLesson(state.selectedLessonIdx));
        el.btnCoachPreviewOnStage.addEventListener('click', previewLessonOnStage);
        el.btnPracticeNext.addEventListener('click', () => selectTutorialLesson(state.selectedLessonIdx + 1, true));
        el.btnPracticeStop.addEventListener('click', stopPracticeLesson);

        // 舞臺控制
        el.btnFlipMirror.addEventListener('click', () => {
            state.mirrored = !state.mirrored;
            tracker.setMirrored(state.mirrored);
            el.btnFlipMirror.classList.toggle('is-active', state.mirrored);
        });
        el.btnFullscreen.addEventListener('click', () => {
            if (!document.fullscreenElement) el.stageFrame.requestFullscreen?.().catch(() => {});
            else document.exitFullscreen?.().catch(() => {});
        });

        el.btnUploadBg.addEventListener('click', () => el.inputUploadBg.click());
        el.inputUploadBg.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = async () => {
                    stopCameraStreamOnly();
                    state.uploadedPhoto = img;
                    state.mode = 'photo';
                    tracker.setMode('photo');
                    updateModeUI();
                    showToast('已載入照片並套用 3D 裝甲！可拖曳人物對齊臉部', 'fa-solid fa-image');
                    await tracker.detectStaticImage(img);
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
            e.target.value = '';
        });

        document.querySelectorAll('[data-demo-pose]').forEach((btn) => {
            btn.addEventListener('click', () => {
                audio.ensureContext();
                setDemoPresetUI(btn.dataset.demoPose);
            });
        });

        // 拍照與錄影
        el.btnTimerMode.addEventListener('click', () => {
            const cycle = [0, 3, 5];
            const next = cycle[(cycle.indexOf(state.timerSeconds) + 1) % cycle.length];
            state.timerSeconds = next;
            el.timerModeLabel.textContent = next === 0 ? '即時' : `${next}秒`;
            el.btnTimerMode.classList.toggle('is-active', next > 0);
        });
        el.btnTakePhoto.addEventListener('click', () => startPhotoCapture());
        el.btnRecordVideo.addEventListener('click', toggleVideoRecording);
        el.btnLatestPreview.addEventListener('click', () => { if (state.gallery.length > 0) openLightbox(state.gallery[0].id); });
        el.btnOpenGalleryDock.addEventListener('click', () => el.galleryModal.classList.remove('hidden'));

        // 文字、字體與相框
        el.toggleFxText.addEventListener('change', (e) => { state.showFxText = e.target.checked; });
        el.inputFxText.addEventListener('input', (e) => { state.fxText = e.target.value; state.userEditedText = true; });
        el.btnRandomSlogan.addEventListener('click', () => {
            const pool = [...getEditingHero().slogans, ...FUN_GLOBAL_SLOGANS];
            const pick = pool[Math.floor(Math.random() * pool.length)];
            state.fxText = pick; state.userEditedText = false; el.inputFxText.value = pick;
        });

        document.querySelectorAll('[data-text-font]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.textFont;
                state.fxTextFont = key;
                document.querySelectorAll('[data-text-font]').forEach((b) => b.classList.toggle('is-active', b === btn));
                const cfg = FX_FONT_CATALOG[key];
                if (cfg) {
                    document.fonts?.load?.(`${cfg.weight} 52px ${cfg.family}`).catch(() => {});
                    showToast(`字體切換：${cfg.label}`, 'fa-solid fa-spell-check');
                }
            });
        });

        document.querySelectorAll('[data-text-style]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.fxTextStyle = btn.dataset.textStyle;
                document.querySelectorAll('[data-text-style]').forEach((b) => b.classList.toggle('is-active', b === btn));
            });
        });
        el.sliderTextSize.addEventListener('input', (e) => {
            state.fxTextSize = Number(e.target.value);
            el.textSizeVal.textContent = `${state.fxTextSize}%`;
        });
        document.querySelectorAll('[data-text-pos]').forEach((btn) => {
            btn.addEventListener('click', () => {
                renderer.setTextPresetPosition(btn.dataset.textPos);
                document.querySelectorAll('[data-text-pos]').forEach((b) => b.classList.toggle('is-active', b === btn));
            });
        });
        document.querySelectorAll('[data-frame]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.frameStyle = btn.dataset.frame;
                document.querySelectorAll('[data-frame]').forEach((b) => b.classList.toggle('is-active', b === btn));
            });
        });
        el.toggleMascotPhoto.addEventListener('change', (e) => { state.showMascotPhoto = e.target.checked; });

        // 進階設定
        el.toggleFaceClear.addEventListener('change', (e) => {
            state.faceClearMode = e.target.checked;
            showToast(state.faceClearMode ? '已開啟全露臉 3D 開面裝甲' : '已切換經典覆面 3D 頭盔', 'fa-solid fa-face-smile');
        });
        el.togglePlayerBadges.addEventListener('change', (e) => { state.showPlayerBadges = e.target.checked; });
        el.toggleAutoSnap.addEventListener('change', (e) => { state.autoPoseSnap = e.target.checked; });
        el.toggleSkeleton.addEventListener('change', (e) => { state.showSkeleton = e.target.checked; });
        el.toggleTimestamp.addEventListener('change', (e) => { state.showTimestamp = e.target.checked; });

        el.sliderFxIntensity.addEventListener('input', (e) => {
            const v = Number(e.target.value);
            state.fxIntensity = v / 100;
            el.fxIntensityVal.textContent = `${v}%`;
        });
        el.sliderVolume.addEventListener('input', (e) => {
            const v = Number(e.target.value);
            audio.setVolume(v / 100);
            el.volumeVal.textContent = `${v}%`;
        });
        el.btnTriggerBurst.addEventListener('click', () => { audio.ensureContext(); triggerTeamBurst(true); closeDrawer(); });
        el.btnResetPositions.addEventListener('click', () => {
            renderer.resetOverlayPositions();
            tracker.clearAllManualOverrides();
            showToast('已重設位置', 'fa-solid fa-rotate-left');
        });

        // 藝廊與 Modal
        el.btnCloseGallery.addEventListener('click', () => el.galleryModal.classList.add('hidden'));
        el.btnClearGallery.addEventListener('click', () => {
            state.gallery.forEach((i) => { if (i.type === 'video' && i.url.startsWith('blob:')) URL.revokeObjectURL(i.url); });
            state.gallery = [];
            refreshGalleryUI();
        });
        el.btnCloseLightbox.addEventListener('click', closeLightbox);
        el.btnLightboxDownload.addEventListener('click', () => {
            const item = state.gallery.find((x) => x.id === state.activeLightboxId);
            if (item) downloadGalleryItem(item);
        });
        el.btnLightboxDelete.addEventListener('click', () => {
            if (!state.activeLightboxId) return;
            removeFromGallery(state.activeLightboxId);
            closeLightbox();
        });
        el.btnHelpOpen.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
        el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
        el.btnHelpOk.addEventListener('click', () => el.helpModal.classList.add('hidden'));
        [el.galleryModal, el.lightboxModal, el.helpModal].forEach((m) => {
            m.addEventListener('click', (e) => {
                if (e.target === m) {
                    if (m === el.lightboxModal) closeLightbox();
                    else m.classList.add('hidden');
                }
            });
        });

        global.addEventListener('keydown', (e) => {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (e.key === 'Escape') {
                closeLightbox();
                el.galleryModal.classList.add('hidden');
                el.helpModal.classList.add('hidden');
                if (state.drawerOpen) closeDrawer();
            } else if (e.code === 'Space') {
                e.preventDefault();
                startPhotoCapture();
            } else if (e.key.toLowerCase() === 'b') {
                audio.ensureContext();
                triggerTeamBurst(true);
            }
        });

        /* ==================================================================
           8. 輔助函式與主迴圈
           ================================================================== */
        function showToast(msg, icon = 'fa-solid fa-bolt', isWarn = false) {
            const node = document.createElement('div');
            node.className = `toast-item${isWarn ? ' is-warn' : ''}`;
            node.innerHTML = `<i class="${icon}"></i><span>${msg}</span>`;
            el.toastContainer.appendChild(node);
            setTimeout(() => {
                node.style.opacity = '0';
                node.style.transition = 'opacity 0.25s ease';
                setTimeout(() => node.remove(), 260);
            }, 2600);
        }

        function formatTimeShort(d) {
            return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
        }

        let lastMs = performance.now();

        function mainLoop(nowMs) {
            const dtSec = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
            lastMs = nowMs;

            if (state.mode === 'camera') tracker.feedVideoFrame(el.video);
            const poseData = tracker.update(dtSec, nowMs);
            state.latestPoseData = poseData;

            updatePracticeEvaluation(dtSec, nowMs, poseData);

            const activeLesson = POSE_TUTORIAL_LESSONS[state.selectedLessonIdx];
            const renderInfo = renderer.render(dtSec, nowMs, {
                heroId: getEditingHero().id,
                playerHeroes: state.playerHeroes.slice(0, state.playerCount),
                editingSlot: state.editingSlot,
                showPlayerBadges: state.showPlayerBadges,
                faceClearMode: state.faceClearMode,
                mode: state.mode,
                videoEl: el.video,
                uploadedPhoto: state.uploadedPhoto,
                mirrored: state.mirrored,
                poseData,
                practiceLesson: state.isPracticing ? activeLesson : null,
                practiceProgress: state.practiceProgress,
                showSkeleton: state.showSkeleton,
                showFxText: state.showFxText,
                fxText: state.fxText,
                fxTextFont: state.fxTextFont,
                fxTextStyle: state.fxTextStyle,
                fxTextSize: state.fxTextSize,
                showMascotPhoto: state.showMascotPhoto,
                frameStyle: state.frameStyle,
                showSpeedlines: state.showSpeedlines,
                showParticles: state.showParticles,
                showAura: state.showAura,
                showTimestamp: state.showTimestamp,
                fxIntensity: state.fxIntensity,
                colorFilter: state.colorFilter
            });

            // 只有比出「指定姿勢」觸發 3D 必殺特效時，才浮現驚喜徽章並播放一次變身音效！
            if (renderInfo && renderInfo.specialTriggered) {
                el.specialFxBadge.classList.remove('hidden');
                el.specialFxText.textContent = renderInfo.specialLabel || '3D 必殺特效觸發！';
                if (!state.wasSpecialTriggered && nowMs - state.lastSpecialSfxMs > 2200) {
                    state.lastSpecialSfxMs = nowMs;
                    audio.playHeroTransform(renderInfo.specialHeroId || getEditingHero().id);
                    mascot.triggerExcitement(900);
                }
                state.wasSpecialTriggered = true;
            } else {
                el.specialFxBadge.classList.add('hidden');
                state.wasSpecialTriggered = false;
            }

            if (state.drawerOpen && state.activeDrawerTab === 'tutorial') {
                coachRenderer.render(nowMs, activeLesson);
            }

            global.requestAnimationFrame(mainLoop);
        }

        renderHeroGrid();
        renderPlayerSlots();
        syncHeroSelectionUI();
        selectTutorialLesson(0, false);
        setPlayerCount(1, false);
        refreshCameraDevices(false);
        updateModeUI();
        refreshGalleryUI();
        global.requestAnimationFrame(mainLoop);
    });
})(window);
