/**
 * Motion Transform Pose — Three.js WebGL 真 3D 立體英雄開面裝甲與必殺特效引擎
 * 採用 PBR 金屬／寶石／自發光材質與三點動態攝影棚燈光，支援 1~12 人同時穿戴全露臉 3D 裝甲，
 * 並僅於玩家比出指定招牌姿勢時啟動華麗 3D 必殺光束、能量球、星杖與加速光環！
 */
(function (global) {
    'use strict';

    class Hero3DEngine {
        constructor(width = 1280, height = 720) {
            this.width = width;
            this.height = height;
            this.available = typeof global.THREE !== 'undefined';
            this.domElement = null;

            if (!this.available) return;

            const THREE = global.THREE;
            try {
                this.renderer = new THREE.WebGLRenderer({
                    alpha: true,
                    antialias: true,
                    preserveDrawingBuffer: true,
                    powerPreference: 'high-performance'
                });
                this.renderer.setSize(width, height, false);
                this.renderer.setPixelRatio(1);
                this.renderer.setClearColor(0x000000, 0);
                this.renderer.outputEncoding = THREE.sRGBEncoding;
                this.domElement = this.renderer.domElement;
            } catch (_) {
                this.available = false;
                return;
            }

            // 正交攝影機：座標與 1280x720 畫布像素完全 1:1 對齊（x: -W/2..W/2, y: -H/2..H/2）
            this.scene = new THREE.Scene();
            this.camera = new THREE.OrthographicCamera(
                -width / 2, width / 2,
                height / 2, -height / 2,
                -1500, 1500
            );
            this.camera.position.z = 800;

            // 攝影棚三點立體打光（主光、冷色邊緣輪廓光、暖色補光），讓 3D 金屬裝甲呈現高級立體高光！
            const ambient = new THREE.AmbientLight(0xdbe8ff, 0.78);
            this.scene.add(ambient);

            const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
            keyLight.position.set(320, 460, 620);
            this.scene.add(keyLight);

            const rimCyan = new THREE.DirectionalLight(0x00e5ff, 0.95);
            rimCyan.position.set(-480, 220, 280);
            this.scene.add(rimCyan);

            const rimWarm = new THREE.DirectionalLight(0xff8c42, 0.7);
            rimWarm.position.set(420, -260, 320);
            this.scene.add(rimWarm);

            // 共用 PBR 高質感材質庫（減少重複建立，12 人同框也 60fps 絲滑）
            this.mats = this._createMaterials(THREE);
            this.geos = this._createGeometries(THREE);

            // 為最多 12 位玩家建立專屬 3D 裝備插槽池
            this.slotPools = [];
            for (let i = 0; i < 12; i++) {
                const root = new THREE.Group();
                root.visible = false;
                this.scene.add(root);
                this.slotPools.push({
                    root,
                    currentHeroId: null,
                    rig: null
                });
            }
        }

        _createMaterials(THREE) {
            return {
                ironRed: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.82, roughness: 0.22 }),
                ironGold: new THREE.MeshStandardMaterial({ color: 0xffc824, metalness: 0.88, roughness: 0.18 }),
                cyanGlow: new THREE.MeshStandardMaterial({ color: 0xb8ffff, emissive: 0x00e5ff, emissiveIntensity: 1.6, metalness: 0.2, roughness: 0.15 }),
                cyanBeam: new THREE.MeshBasicMaterial({ color: 0x4df6ff, transparent: true, opacity: 0.78 }),
                whiteCore: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 }),

                superRed: new THREE.MeshStandardMaterial({ color: 0xd9142c, metalness: 0.18, roughness: 0.55, side: THREE.DoubleSide }),
                superGold: new THREE.MeshStandardMaterial({ color: 0xffd60a, metalness: 0.85, roughness: 0.2, emissive: 0x664400, emissiveIntensity: 0.35 }),
                superBlue: new THREE.MeshStandardMaterial({ color: 0x1665e8, metalness: 0.55, roughness: 0.3 }),
                heatBeam: new THREE.MeshBasicMaterial({ color: 0xff3b1f, transparent: true, opacity: 0.78 }),
                hairDark: new THREE.MeshStandardMaterial({ color: 0x141824, metalness: 0.25, roughness: 0.4 }),

                kongFur: new THREE.MeshStandardMaterial({ color: 0x4d2e1b, metalness: 0.1, roughness: 0.82 }),
                kongLava: new THREE.MeshStandardMaterial({ color: 0xff7b00, emissive: 0xff4800, emissiveIntensity: 1.25, metalness: 0.35, roughness: 0.35 }),
                kongRock: new THREE.MeshStandardMaterial({ color: 0x3a2417, metalness: 0.3, roughness: 0.75 }),

                sailorGold: new THREE.MeshStandardMaterial({ color: 0xffe066, metalness: 0.85, roughness: 0.18, emissive: 0x664d00, emissiveIntensity: 0.35 }),
                sailorPink: new THREE.MeshStandardMaterial({ color: 0xff3c8e, metalness: 0.35, roughness: 0.28, emissive: 0x770036, emissiveIntensity: 0.45 }),
                sailorGem: new THREE.MeshStandardMaterial({ color: 0xff1e6e, emissive: 0xff0055, emissiveIntensity: 1.1, metalness: 0.4, roughness: 0.1 }),
                crystalWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffc6e5, emissiveIntensity: 0.9, metalness: 0.5, roughness: 0.1 }),

                saiyanGold: new THREE.MeshStandardMaterial({ color: 0xffe14d, emissive: 0xff9e00, emissiveIntensity: 0.75, metalness: 0.55, roughness: 0.22 }),
                saiyanArmor: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.45, roughness: 0.3 }),

                ninjaSteel: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.18 }),
                ninjaDark: new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.35, roughness: 0.5 }),
                ninjaPurple: new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 1.1, metalness: 0.3, roughness: 0.25 }),
                sakuraPink: new THREE.MeshStandardMaterial({ color: 0xff85b8, emissive: 0xff4fa3, emissiveIntensity: 0.65, side: THREE.DoubleSide }),

                riderDark: new THREE.MeshStandardMaterial({ color: 0x12192b, metalness: 0.72, roughness: 0.25 }),
                riderGreen: new THREE.MeshStandardMaterial({ color: 0x39ff14, emissive: 0x1fd100, emissiveIntensity: 1.25, metalness: 0.35, roughness: 0.2 }),
                riderEye: new THREE.MeshStandardMaterial({ color: 0xff2e63, emissive: 0xff0a4b, emissiveIntensity: 1.35, metalness: 0.4, roughness: 0.12 }),

                tigerOrange: new THREE.MeshStandardMaterial({ color: 0xff8c00, metalness: 0.25, roughness: 0.48 }),
                tigerCream: new THREE.MeshStandardMaterial({ color: 0xffe0b5, metalness: 0.15, roughness: 0.6 }),
                tigerGlass: new THREE.MeshStandardMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.16, metalness: 0.9, roughness: 0.08 }),
                tigerDarkLens: new THREE.MeshStandardMaterial({ color: 0x090d1a, transparent: true, opacity: 0.9, metalness: 0.92, roughness: 0.1 }),
                rainbowRing: new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00d9ff, emissiveIntensity: 1.1, metalness: 0.5, roughness: 0.2 })
            };
        }

        _createGeometries(THREE) {
            return {
                sphere: new THREE.SphereGeometry(1, 20, 16),
                octa: new THREE.OctahedronGeometry(1, 0),
                cone: new THREE.ConeGeometry(1, 2, 12),
                cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
                box: new THREE.BoxGeometry(1, 1, 1),
                torus: new THREE.TorusGeometry(1, 0.12, 12, 32),
                torusThin: new THREE.TorusGeometry(1, 0.055, 10, 32),
                ringFlat: new THREE.RingGeometry(0.7, 1, 24)
            };
        }

        /**
         * 座標轉換：畫布像素 (0..W, 0..H) 轉 Three.js 正交座標
         */
        _pxToWorld(px, py) {
            return {
                x: px - this.width * 0.5,
                y: this.height * 0.5 - py
            };
        }

        /**
         * 依據角色建立完整 3D 裝甲模組（頭組件、左肩、右肩、胸口、腰部、左手、右手、必殺特技群組）
         */
        _buildHeroRig(heroId) {
            const THREE = global.THREE;
            const rig = {
                heroId,
                root: new THREE.Group(),
                headOpen: new THREE.Group(),   // 全露臉開面 3D 頭飾
                headMask: new THREE.Group(),   // 經典覆面 3D 頭盔（切換面罩時顯示）
                chest: new THREE.Group(),
                waist: new THREE.Group(),
                leftShoulder: new THREE.Group(),
                rightShoulder: new THREE.Group(),
                leftHand: new THREE.Group(),
                rightHand: new THREE.Group(),
                backCape: new THREE.Group(),
                specialFX: new THREE.Group(),  // 僅於「比到指定姿勢」時觸發的 3D 必殺大招特效！
                animParts: {}
            };

            rig.root.add(
                rig.backCape, rig.chest, rig.waist,
                rig.leftShoulder, rig.rightShoulder,
                rig.leftHand, rig.rightHand,
                rig.headOpen, rig.headMask,
                rig.specialFX
            );

            switch (heroId) {
                case 'ironman': this._buildIronMan3D(THREE, rig); break;
                case 'superman': this._buildSuperman3D(THREE, rig); break;
                case 'kong': this._buildKong3D(THREE, rig); break;
                case 'sailormoon': this._buildSailorMoon3D(THREE, rig); break;
                case 'saiyan': this._buildSaiyan3D(THREE, rig); break;
                case 'ninja': this._buildNinja3D(THREE, rig); break;
                case 'rider': this._buildRider3D(THREE, rig); break;
                case 'chilltiger':
                default: this._buildChillTiger3D(THREE, rig); break;
            }
            return rig;
        }

        /* ==================================================================
           (1) 鋼鐵人 3D Mark 裝甲：開面頭盔、立體肩甲、10 瓣 3D 方舟反應爐、雙掌 3D 離子砲
           ================================================================== */
        _buildIronMan3D(THREE, rig) {
            const { ironRed, ironGold, cyanGlow, cyanBeam, whiteCore } = this.mats;
            const { sphere, box, cyl, torus, torusThin, cone } = this.geos;

            // --- 開面露臉 3D 頭盔 ---
            // 上掀式金色裝甲面蓋（高掛前額上方並微微傾斜，電影感十足！）
            const visor = new THREE.Mesh(box, ironGold);
            visor.scale.set(1.18, 0.56, 0.42);
            visor.position.set(0, 1.24, 0.25);
            visor.rotation.x = -0.58;
            rig.headOpen.add(visor);

            const crown = new THREE.Mesh(sphere, ironRed);
            crown.scale.set(1.06, 0.55, 0.92);
            crown.position.set(0, 0.95, -0.15);
            rig.headOpen.add(crown);

            // 左右 3D 立體機械護耳 + 下顎紅金護腮外框（臉部完全簍空！）
            [-1, 1].forEach((dir) => {
                const ear = new THREE.Mesh(cyl, ironRed);
                ear.scale.set(0.28, 0.85, 0.52);
                ear.position.set(dir * 1.12, 0.08, 0.05);
                ear.rotation.z = dir * 0.1;
                rig.headOpen.add(ear);

                const earGlow = new THREE.Mesh(box, cyanGlow);
                earGlow.scale.set(0.08, 0.34, 0.24);
                earGlow.position.set(dir * 1.24, 0.08, 0.22);
                rig.headOpen.add(earGlow);

                const jaw = new THREE.Mesh(box, ironGold);
                jaw.scale.set(0.24, 0.66, 0.4);
                jaw.position.set(dir * 0.86, -0.62, 0.12);
                jaw.rotation.z = dir * -0.45;
                rig.headOpen.add(jaw);
            });

            // 臉周左右雙側斷開式 3D 青藍全息掃描細弧（俐落不擋臉）
            const hudGroup = new THREE.Group();
            const arcGeo = new THREE.TorusGeometry(1.42, 0.035, 8, 24, Math.PI * 0.42);
            const arcR = new THREE.Mesh(arcGeo, cyanGlow);
            arcR.rotation.z = -Math.PI * 0.21;
            const arcL = new THREE.Mesh(arcGeo, cyanGlow);
            arcL.rotation.z = Math.PI - Math.PI * 0.21;
            hudGroup.add(arcR, arcL);
            rig.headOpen.add(hudGroup);
            rig.animParts.hudRing = hudGroup;

            // --- 經典覆面 3D 頭盔（切換至經典面罩時） ---
            const fullHelm = new THREE.Mesh(sphere, ironRed);
            fullHelm.scale.set(1.06, 1.18, 0.96);
            rig.headMask.add(fullHelm);
            const facePlate = new THREE.Mesh(box, ironGold);
            facePlate.scale.set(1.18, 1.38, 0.5);
            facePlate.position.set(0, -0.04, 0.62);
            rig.headMask.add(facePlate);
            [-1, 1].forEach((dir) => {
                const eye = new THREE.Mesh(box, cyanGlow);
                eye.scale.set(0.36, 0.11, 0.18);
                eye.position.set(dir * 0.34, 0.12, 0.88);
                eye.rotation.z = dir * 0.12;
                rig.headMask.add(eye);
            });

            // --- 3D 雙肩紅金裝甲 ---
            [rig.leftShoulder, rig.rightShoulder].forEach((sh, i) => {
                const dir = i === 0 ? -1 : 1;
                const pad = new THREE.Mesh(sphere, ironRed);
                pad.scale.set(0.55, 0.36, 0.48);
                pad.rotation.z = dir * 0.32;
                sh.add(pad);
                const trim = new THREE.Mesh(torusThin, ironGold);
                trim.scale.set(0.52, 0.36, 0.52);
                trim.rotation.x = Math.PI * 0.45;
                sh.add(trim);
            });

            // --- 胸口 3D 多層次立體方舟反應爐 ---
            const housing = new THREE.Mesh(torus, ironGold);
            housing.scale.set(0.42, 0.42, 0.42);
            rig.chest.add(housing);

            const coreDisc = new THREE.Mesh(cyl, cyanGlow);
            coreDisc.scale.set(0.34, 0.14, 0.34);
            coreDisc.rotation.x = Math.PI * 0.5;
            rig.chest.add(coreDisc);

            const turbine = new THREE.Group();
            for (let k = 0; k < 8; k++) {
                const fin = new THREE.Mesh(box, ironRed);
                const a = (k / 8) * Math.PI * 2;
                fin.scale.set(0.05, 0.18, 0.16);
                fin.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.08);
                fin.rotation.z = a + Math.PI * 0.5;
                turbine.add(fin);
            }
            rig.chest.add(turbine);
            rig.animParts.turbine = turbine;

            // --- 雙手 3D 衝擊炮裝甲手套 ---
            [rig.leftHand, rig.rightHand].forEach((hand) => {
                const gauntlet = new THREE.Mesh(torus, ironRed);
                gauntlet.scale.set(0.32, 0.32, 0.32);
                hand.add(gauntlet);
                const palmGlow = new THREE.Mesh(sphere, cyanGlow);
                palmGlow.scale.set(0.24, 0.24, 0.16);
                hand.add(palmGlow);
            });

            // --- 必殺特效（指定姿勢觸發：雙掌 3D 離子光束 + 衝擊光環） ---
            const beams = [];
            for (let i = 0; i < 2; i++) {
                const bGroup = new THREE.Group();
                const outer = new THREE.Mesh(cone, cyanBeam);
                outer.scale.set(34, 180, 34);
                outer.position.y = 180;
                outer.rotation.x = Math.PI;
                const inner = new THREE.Mesh(cone, whiteCore);
                inner.scale.set(14, 175, 14);
                inner.position.y = 175;
                inner.rotation.x = Math.PI;
                const ring = new THREE.Mesh(torusThin, cyanGlow);
                ring.scale.set(36, 36, 36);
                ring.rotation.x = Math.PI * 0.5;
                ring.position.y = 55;
                bGroup.add(outer, inner, ring);
                rig.specialFX.add(bGroup);
                beams.push(bGroup);
            }
            rig.animParts.ironBeams = beams;
        }

        /* ==================================================================
           (2) 超人 3D 英雄裝甲：波浪立體紅披風、3D 鑽石浮雕徽章、眼角 3D 熱視線與音爆環
           ================================================================== */
        _buildSuperman3D(THREE, rig) {
            const { superRed, superGold, superBlue, heatBeam, whiteCore, hairDark, cyanGlow } = this.mats;
            const { box, octa, torus, torusThin, cyl } = this.geos;

            // 額頭立體 3D S 捲瀏海（完全露臉！）
            const curl = new THREE.Mesh(torus, hairDark);
            curl.scale.set(0.24, 0.24, 0.24);
            curl.position.set(0.05, 0.92, 0.35);
            rig.headOpen.add(curl);
            rig.headMask.add(curl.clone());

            // 胸前 3D 立體浮雕鑽石 S 徽章
            const shieldBase = new THREE.Mesh(octa, superGold);
            shieldBase.scale.set(0.62, 0.54, 0.22);
            rig.chest.add(shieldBase);

            const shieldRim = new THREE.Mesh(torus, superRed);
            shieldRim.scale.set(0.56, 0.48, 0.35);
            shieldRim.position.z = 0.08;
            rig.chest.add(shieldRim);

            const sBarTop = new THREE.Mesh(box, superRed);
            sBarTop.scale.set(0.42, 0.11, 0.26);
            sBarTop.position.set(0, 0.18, 0.15);
            const sBarMid = new THREE.Mesh(box, superRed);
            sBarMid.scale.set(0.44, 0.11, 0.26);
            sBarMid.rotation.z = -0.35;
            sBarMid.position.set(0, 0, 0.15);
            const sBarBot = new THREE.Mesh(box, superRed);
            sBarBot.scale.set(0.42, 0.11, 0.26);
            sBarBot.position.set(0, -0.18, 0.15);
            rig.chest.add(sBarTop, sBarMid, sBarBot);

            // 雙肩 3D 藍金英雄披風扣 + 分體式雙翼立體飄揚紅披風（胸口中央完全簍空，絕不遮擋真人身體與 S 徽章！）
            const capeWings = [];
            [rig.leftShoulder, rig.rightShoulder].forEach((sh, i) => {
                const dir = i === 0 ? -1 : 1;
                const clasp = new THREE.Mesh(octa, superGold);
                clasp.scale.set(0.26, 0.26, 0.22);
                sh.add(clasp);
                const pad = new THREE.Mesh(box, superBlue);
                pad.scale.set(0.46, 0.24, 0.36);
                pad.position.z = -0.12;
                sh.add(pad);

                // 自雙肩向外後方張開的 3D 絲絨波浪披風雙翼
                const wingGeo = new THREE.PlaneGeometry(1.35, 2.75, 6, 8);
                const wing = new THREE.Mesh(wingGeo, superRed);
                wing.position.set(dir * 0.88, -1.32, -0.45);
                wing.rotation.z = dir * 0.22;
                wing.rotation.y = dir * 0.32;
                sh.add(wing);
                capeWings.push({ mesh: wing, base: wingGeo.attributes.position.array.slice(), dir });
            });
            rig.animParts.capeWings = capeWings;

            // 必殺特效（指定姿勢觸發：3D 眼角外射雷射 + 3D 超音速白色起飛氣錐環）
            const laserPair = [];
            for (let i = 0; i < 2; i++) {
                const lGroup = new THREE.Group();
                const outer = new THREE.Mesh(cyl, heatBeam);
                outer.scale.set(9, 260, 9);
                outer.position.y = -130;
                const inner = new THREE.Mesh(cyl, whiteCore);
                inner.scale.set(3.5, 258, 3.5);
                inner.position.y = -130;
                lGroup.add(outer, inner);
                rig.specialFX.add(lGroup);
                laserPair.push(lGroup);
            }
            const sonicRings = [];
            for (let k = 0; k < 2; k++) {
                const sr = new THREE.Mesh(torusThin, cyanGlow);
                sr.rotation.x = Math.PI * 0.42;
                rig.specialFX.add(sr);
                sonicRings.push(sr);
            }
            rig.animParts.superLasers = laserPair;
            rig.animParts.sonicRings = sonicRings;
        }

        /* ==================================================================
           (3) 金剛 3D 巨獸王者：黃金尖冠、3D 毛絨獸耳、熔岩巨肩甲與 3D 狂暴巨拳
           ================================================================== */
        _buildKong3D(THREE, rig) {
            const { kongFur, kongLava, kongRock, superGold } = this.mats;
            const { sphere, cone, box, octa, torus } = this.geos;

            // 頭頂 3D 狂野巨獸尖鬃 + 黃金王者皇冠（置於高處完全露臉！）
            [-1, 1].forEach((dir) => {
                const ear = new THREE.Mesh(sphere, kongFur);
                ear.scale.set(0.36, 0.36, 0.28);
                ear.position.set(dir * 1.16, 0.12, -0.05);
                rig.headOpen.add(ear);
                const earInner = new THREE.Mesh(sphere, kongLava);
                earInner.scale.set(0.18, 0.18, 0.18);
                earInner.position.set(dir * 1.16, 0.12, 0.14);
                rig.headOpen.add(earInner);
            });

            const crownBand = new THREE.Mesh(torus, superGold);
            crownBand.scale.set(0.86, 0.86, 0.86);
            crownBand.rotation.x = Math.PI * 0.46;
            crownBand.position.set(0, 0.96, 0.02);
            rig.headOpen.add(crownBand);

            [-0.55, 0, 0.55].forEach((ox, idx) => {
                const spike = new THREE.Mesh(cone, idx === 1 ? superGold : kongLava);
                spike.scale.set(0.24, idx === 1 ? 0.55 : 0.38, 0.24);
                spike.position.set(ox, 1.32 + (idx === 1 ? 0.14 : 0), 0.12);
                spike.rotation.z = -ox * 0.35;
                rig.headOpen.add(spike);
            });

            // 經典面罩額外加上發光獸瞳
            rig.headMask.add(rig.headOpen.clone());
            [-1, 1].forEach((dir) => {
                const eye = new THREE.Mesh(octa, kongLava);
                eye.scale.set(0.22, 0.12, 0.16);
                eye.position.set(dir * 0.35, 0.1, 0.85);
                rig.headMask.add(eye);
            });

            // 雙肩 3D 熔岩裂紋巨獸肩鎧
            [rig.leftShoulder, rig.rightShoulder].forEach((sh) => {
                const armor = new THREE.Mesh(octa, kongRock);
                armor.scale.set(0.58, 0.44, 0.52);
                sh.add(armor);
                const vein = new THREE.Mesh(torus, kongLava);
                vein.scale.set(0.45, 0.45, 0.45);
                vein.rotation.x = 0.9;
                sh.add(vein);
            });

            // 雙手 3D 巨無霸熔岩指節能量巨拳
            [rig.leftHand, rig.rightHand].forEach((hand) => {
                const fist = new THREE.Mesh(box, kongRock);
                fist.scale.set(0.95, 0.82, 0.82);
                hand.add(fist);
                for (let k = -1; k <= 1; k++) {
                    const knuckle = new THREE.Mesh(octa, kongLava);
                    knuckle.scale.set(0.22, 0.22, 0.22);
                    knuckle.position.set(k * 0.32, 0.35, 0.38);
                    hand.add(knuckle);
                }
            });

            // 必殺特效（指定姿勢觸發：3D 熔岩震波雙環 + 8 顆漂浮自轉 3D 裂地碎石）
            const shockRings = [];
            for (let i = 0; i < 2; i++) {
                const rMesh = new THREE.Mesh(torus, kongLava);
                rig.specialFX.add(rMesh);
                shockRings.push(rMesh);
            }
            const rocks = [];
            for (let k = 0; k < 8; k++) {
                const rk = new THREE.Mesh(octa, k % 2 === 0 ? kongLava : kongRock);
                rk.scale.set(16, 16, 16);
                rig.specialFX.add(rk);
                rocks.push(rk);
            }
            rig.animParts.kongRings = shockRings;
            rig.animParts.kongRocks = rocks;
        }

        /* ==================================================================
           (4) 美少女戰士 3D 月光星辰裝甲：3D 月冠皇冠、鑽石蝴蝶結、3D 月光魔法星杖與旋轉緞帶
           ================================================================== */
        _buildSailorMoon3D(THREE, rig) {
            const { sailorGold, sailorPink, sailorGem, crystalWhite } = this.mats;
            const { sphere, octa, torus, torusThin, cone, cyl } = this.geos;

            // 高髮際 3D 金色 Tiara 月冠 + 紅寶石 + 頭頂旋轉 3D 黃金彎月
            const tiara = new THREE.Mesh(torusThin, sailorGold);
            tiara.scale.set(0.95, 0.95, 0.95);
            tiara.rotation.x = Math.PI * 0.48;
            tiara.position.set(0, 0.84, 0.1);
            rig.headOpen.add(tiara);

            const gem = new THREE.Mesh(octa, sailorGem);
            gem.scale.set(0.18, 0.24, 0.16);
            gem.position.set(0, 0.92, 0.72);
            rig.headOpen.add(gem);

            // 左右 3D 黃金丸子髮髻 + 飄逸垂墜雙馬尾（完全於臉外側）
            [-1, 1].forEach((dir) => {
                const bun = new THREE.Mesh(sphere, sailorGold);
                bun.scale.set(0.32, 0.32, 0.32);
                bun.position.set(dir * 1.05, 0.82, -0.05);
                rig.headOpen.add(bun);

                const bunRing = new THREE.Mesh(torus, sailorPink);
                bunRing.scale.set(0.28, 0.28, 0.28);
                bunRing.position.set(dir * 1.05, 0.82, 0.12);
                rig.headOpen.add(bunRing);

                const tail = new THREE.Mesh(cone, sailorGold);
                tail.scale.set(0.22, 1.05, 0.22);
                tail.position.set(dir * 1.38, -0.25, -0.25);
                tail.rotation.z = dir * 0.24;
                tail.rotation.x = Math.PI;
                rig.headOpen.add(tail);
            });

            // 頭頂漂浮自轉 3D 星星月飾
            const haloStar = new THREE.Mesh(octa, sailorGold);
            haloStar.scale.set(0.32, 0.32, 0.18);
            haloStar.position.set(0, 1.56, 0.15);
            rig.headOpen.add(haloStar);
            rig.animParts.haloStar = haloStar;
            rig.headMask.add(rig.headOpen.clone());

            // 胸前 3D 立體大紅蝴蝶結 + 鑽石銀水晶胸針
            [-1, 1].forEach((dir) => {
                const wing = new THREE.Mesh(cone, sailorPink);
                wing.scale.set(0.42, 0.56, 0.24);
                wing.rotation.z = dir * Math.PI * 0.5;
                wing.position.set(dir * 0.42, 0, 0.1);
                rig.chest.add(wing);
            });
            const crystal = new THREE.Mesh(octa, crystalWhite);
            crystal.scale.set(0.28, 0.28, 0.28);
            crystal.position.z = 0.22;
            rig.chest.add(crystal);
            rig.animParts.crystal = crystal;

            // 必殺特效（指定姿勢觸發：3D 月光星杖 + 土星式斜環繞粉金絲帶環，絕不切過臉部！）
            const wand = new THREE.Group();
            const stick = new THREE.Mesh(cyl, sailorPink);
            stick.scale.set(5.5, 118, 5.5);
            stick.position.y = 50;
            const headRing = new THREE.Mesh(torus, sailorGold);
            headRing.scale.set(24, 24, 24);
            headRing.position.y = 118;
            const topCrystal = new THREE.Mesh(octa, crystalWhite);
            topCrystal.scale.set(14, 14, 14);
            topCrystal.position.y = 118;
            wand.add(stick, headRing, topCrystal);
            rig.specialFX.add(wand);

            const magicRings = [];
            const ribbonGeo = new THREE.TorusGeometry(1, 0.032, 10, 40);
            for (let i = 0; i < 2; i++) {
                const mr = new THREE.Mesh(ribbonGeo, i === 0 ? sailorPink : sailorGold);
                rig.specialFX.add(mr);
                magicRings.push(mr);
            }
            rig.animParts.sailorWand = wand;
            rig.animParts.sailorRings = magicRings;
        }

        /* ==================================================================
           (5) 超級賽亞人 3D 黃金覺醒：11 束多面立體黃金怒髮、戰鬥肩甲與 3D 龜派氣功球
           ================================================================== */
        _buildSaiyan3D(THREE, rig) {
            const { saiyanGold, saiyanArmor, superGold, cyanGlow, whiteCore } = this.mats;
            const { cone, box, sphere, torusThin } = this.geos;

            // 11 束 3D 立體多層次黃金衝天尖刺髮（高立髮際線上完全露臉！）
            const spikeSpecs = [
                { x: 0, y: 1.85, z: 0.1, sx: 0.36, sy: 0.92, rz: 0 },
                { x: -0.45, y: 1.72, z: 0.05, sx: 0.32, sy: 0.82, rz: 0.28 },
                { x: 0.45, y: 1.72, z: 0.05, sx: 0.32, sy: 0.82, rz: -0.28 },
                { x: -0.88, y: 1.44, z: -0.05, sx: 0.28, sy: 0.72, rz: 0.56 },
                { x: 0.88, y: 1.44, z: -0.05, sx: 0.28, sy: 0.72, rz: -0.56 },
                { x: -1.16, y: 1.02, z: -0.15, sx: 0.24, sy: 0.58, rz: 0.85 },
                { x: 1.16, y: 1.02, z: -0.15, sx: 0.24, sy: 0.58, rz: -0.85 }
            ];
            const hairGroup = new THREE.Group();
            spikeSpecs.forEach((sp) => {
                const mesh = new THREE.Mesh(cone, saiyanGold);
                mesh.scale.set(sp.sx, sp.sy, sp.sx * 0.9);
                mesh.position.set(sp.x, sp.y, sp.z);
                mesh.rotation.z = sp.rz;
                hairGroup.add(mesh);
            });
            rig.headOpen.add(hairGroup);
            rig.headMask.add(hairGroup.clone());
            rig.animParts.saiyanHair = hairGroup;

            // 雙肩 3D 戰鬥服金白肩甲
            [rig.leftShoulder, rig.rightShoulder].forEach((sh, i) => {
                const dir = i === 0 ? -1 : 1;
                const plate = new THREE.Mesh(box, saiyanArmor);
                plate.scale.set(0.66, 0.26, 0.46);
                plate.rotation.z = dir * -0.25;
                sh.add(plate);
                const trim = new THREE.Mesh(box, superGold);
                trim.scale.set(0.68, 0.08, 0.48);
                trim.position.y = 0.14;
                trim.rotation.z = dir * -0.25;
                sh.add(trim);
            });

            // 必殺特效（指定姿勢觸發：雙掌間 3D 旋轉龜派氣功球 + 3D 黃金爆氣光環）
            const kameOrb = new THREE.Group();
            const core = new THREE.Mesh(sphere, whiteCore);
            core.scale.set(34, 34, 34);
            const shell = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.52 }));
            shell.scale.set(54, 54, 54);
            const r1 = new THREE.Mesh(torusThin, cyanGlow);
            r1.scale.set(66, 66, 66);
            const r2 = new THREE.Mesh(torusThin, superGold);
            r2.scale.set(78, 78, 78);
            r2.rotation.x = Math.PI * 0.5;
            kameOrb.add(core, shell, r1, r2);
            rig.specialFX.add(kameOrb);
            rig.animParts.kameOrb = kameOrb;
        }

        /* ==================================================================
           (6) 疾風忍者 3D 暗影忍具：拉絲銀鋼弧形護額、忍甲護肩與 3D 旋轉螺旋能量丸
           ================================================================== */
        _buildNinja3D(THREE, rig) {
            const { ninjaSteel, ninjaDark, ninjaPurple, cyanGlow, whiteCore, sakuraPink } = this.mats;
            const { box, torus, torusThin, sphere, octa } = this.geos;

            // 高髮際 3D 護額與反光鋼牌（完全露臉！）
            const band = new THREE.Mesh(torus, ninjaDark);
            band.scale.set(0.96, 0.96, 0.96);
            band.rotation.x = Math.PI * 0.48;
            band.position.set(0, 0.85, 0);
            rig.headOpen.add(band);

            const plate = new THREE.Mesh(box, ninjaSteel);
            plate.scale.set(1.08, 0.34, 0.16);
            plate.position.set(0, 0.86, 0.82);
            rig.headOpen.add(plate);

            const emblem = new THREE.Mesh(torusThin, ninjaPurple);
            emblem.scale.set(0.14, 0.14, 0.14);
            emblem.position.set(0, 0.86, 0.92);
            rig.headOpen.add(emblem);
            rig.headMask.add(rig.headOpen.clone());

            // 雙肩 3D 暗紫忍甲護肩
            [rig.leftShoulder, rig.rightShoulder].forEach((sh) => {
                const pad = new THREE.Mesh(box, ninjaDark);
                pad.scale.set(0.54, 0.34, 0.45);
                sh.add(pad);
                const neon = new THREE.Mesh(box, ninjaPurple);
                neon.scale.set(0.56, 0.08, 0.48);
                neon.position.y = 0.14;
                sh.add(neon);
            });

            // 必殺特效（指定姿勢觸發：掌心高速 3D 旋轉螺旋能量丸 + 6 枚 3D 旋轉手裡劍櫻花環）
            const rasengan = new THREE.Group();
            const core = new THREE.Mesh(sphere, whiteCore);
            core.scale.set(22, 22, 22);
            for (let k = 0; k < 3; k++) {
                const swirl = new THREE.Mesh(torusThin, k === 2 ? ninjaPurple : cyanGlow);
                swirl.scale.set(38, 38, 38);
                swirl.rotation.set(k * 1.05, k * 0.85, 0);
                rasengan.add(swirl);
            }
            rasengan.add(core);
            rig.specialFX.add(rasengan);

            const petals = [];
            for (let i = 0; i < 6; i++) {
                const p = new THREE.Mesh(octa, i % 2 === 0 ? sakuraPink : ninjaSteel);
                p.scale.set(12, 12, 4);
                rig.specialFX.add(p);
                petals.push(p);
            }
            rig.animParts.rasengan = rasengan;
            rig.animParts.ninjaOrbit = petals;
        }

        /* ==================================================================
           (7) 假面騎士 3D 賽博戰盔：上掀式複眼頭盔、雙觸角與 3D 雙環渦輪變身腰帶
           ================================================================== */
        _buildRider3D(THREE, rig) {
            const { riderDark, riderGreen, riderEye, ninjaSteel, cyanGlow } = this.mats;
            const { sphere, cyl, box, torus, torusThin } = this.geos;

            // --- 開面露臉 3D 騎士戰盔（護目鏡複眼高掛額頭，全臉完全露出來！） ---
            const dome = new THREE.Mesh(sphere, riderDark);
            dome.scale.set(1.06, 0.56, 0.94);
            dome.position.set(0, 0.94, -0.1);
            rig.headOpen.add(dome);

            [-1, 1].forEach((dir) => {
                // V 字電鍍銀觸角
                const ant = new THREE.Mesh(cyl, ninjaSteel);
                ant.scale.set(0.055, 1.08, 0.055);
                ant.position.set(dir * 0.55, 1.56, 0.16);
                ant.rotation.z = dir * -0.45;
                rig.headOpen.add(ant);

                // 上掀式 3D 發光紅粉複眼（掛在額頭上超帥！）
                const visorEye = new THREE.Mesh(sphere, riderEye);
                visorEye.scale.set(0.38, 0.22, 0.26);
                visorEye.position.set(dir * 0.45, 0.98, 0.62);
                visorEye.rotation.z = dir * -0.22;
                rig.headOpen.add(visorEye);

                // 兩側 3D 科幻護耳
                const ear = new THREE.Mesh(box, riderDark);
                ear.scale.set(0.26, 0.86, 0.46);
                ear.position.set(dir * 1.12, 0.08, 0.04);
                rig.headOpen.add(ear);
                const earBar = new THREE.Mesh(box, riderGreen);
                earBar.scale.set(0.08, 0.58, 0.22);
                earBar.position.set(dir * 1.24, 0.08, 0.18);
                rig.headOpen.add(earBar);
            });

            const jewel = new THREE.Mesh(sphere, riderGreen);
            jewel.scale.set(0.15, 0.15, 0.15);
            jewel.position.set(0, 1.18, 0.72);
            rig.headOpen.add(jewel);

            // --- 經典覆面頭盔 ---
            const maskSphere = new THREE.Mesh(sphere, riderDark);
            maskSphere.scale.set(1.06, 1.12, 0.96);
            rig.headMask.add(maskSphere);
            [-1, 1].forEach((dir) => {
                const fEye = new THREE.Mesh(sphere, riderEye);
                fEye.scale.set(0.4, 0.28, 0.3);
                fEye.position.set(dir * 0.44, 0.12, 0.72);
                fEye.rotation.z = dir * -0.28;
                rig.headMask.add(fEye);
            });

            // 雙肩 3D 騎士裝甲
            [rig.leftShoulder, rig.rightShoulder].forEach((sh) => {
                const p = new THREE.Mesh(box, riderDark);
                p.scale.set(0.56, 0.32, 0.48);
                sh.add(p);
                const g = new THREE.Mesh(torusThin, riderGreen);
                g.scale.set(0.4, 0.4, 0.4);
                sh.add(g);
            });

            // 腰部 3D 旋轉渦輪變身腰帶
            const beltBody = new THREE.Mesh(box, riderDark);
            beltBody.scale.set(1.8, 0.42, 0.36);
            rig.waist.add(beltBody);
            const beltRim = new THREE.Mesh(torus, cyanGlow);
            beltRim.scale.set(0.36, 0.36, 0.36);
            beltRim.position.z = 0.2;
            rig.waist.add(beltRim);

            const rotor = new THREE.Group();
            rotor.position.z = 0.22;
            for (let k = 0; k < 4; k++) {
                const blade = new THREE.Mesh(box, riderGreen);
                blade.scale.set(0.52, 0.1, 0.12);
                blade.rotation.z = (k * Math.PI) / 4;
                rotor.add(blade);
            }
            rig.waist.add(rotor);
            rig.animParts.riderRotor = rotor;

            // 必殺特效（指定姿勢觸發：全身交叉旋轉 3D 電漿雙環）
            const plasmaRings = [];
            for (let i = 0; i < 2; i++) {
                const pr = new THREE.Mesh(torusThin, i === 0 ? riderGreen : cyanGlow);
                rig.specialFX.add(pr);
                plasmaRings.push(pr);
            }
            rig.animParts.riderRings = plasmaRings;
        }

        /* ==================================================================
           (8) 秋老虎 3D 潮酷裝甲：立體虎耳、高透視 3D 彩虹潮鏡、虎王金項鍊與派對星環
           ================================================================== */
        _buildChillTiger3D(THREE, rig) {
            const { tigerOrange, tigerCream, tigerGlass, tigerDarkLens, rainbowRing, superGold, sailorPink } = this.mats;
            const { cone, torus, torusThin, box, octa } = this.geos;

            // 立體 3D 橘黑雙色虎耳
            [-1, 1].forEach((dir) => {
                const ear = new THREE.Mesh(cone, tigerOrange);
                ear.scale.set(0.36, 0.46, 0.28);
                ear.position.set(dir * 0.78, 1.18, 0);
                ear.rotation.z = dir * -0.45;
                rig.headOpen.add(ear);

                const earIn = new THREE.Mesh(cone, tigerCream);
                earIn.scale.set(0.2, 0.26, 0.18);
                earIn.position.set(dir * 0.78, 1.15, 0.16);
                earIn.rotation.z = dir * -0.45;
                rig.headOpen.add(earIn);

                // 高透光 3D 彩虹細框潮鏡（眼神 100% 露出！）
                const frame = new THREE.Mesh(torusThin, rainbowRing);
                frame.scale.set(0.4, 0.28, 0.4);
                frame.position.set(dir * 0.44, 0.12, 0.65);
                rig.headOpen.add(frame);

                const lens = new THREE.Mesh(box, tigerGlass);
                lens.scale.set(0.7, 0.44, 0.04);
                lens.position.set(dir * 0.44, 0.12, 0.64);
                rig.headOpen.add(lens);

                // 臉側可愛 3D 霓虹虎鬚
                for (let k = -1; k <= 1; k++) {
                    const wh = new THREE.Mesh(box, superGold);
                    wh.scale.set(0.42, 0.045, 0.05);
                    wh.position.set(dir * 1.12, -0.14 + k * 0.14, 0.28);
                    wh.rotation.z = dir * k * 0.14;
                    rig.headOpen.add(wh);
                }
            });

            // 鼻樑架
            const bridge = new THREE.Mesh(box, rainbowRing);
            bridge.scale.set(0.18, 0.06, 0.08);
            bridge.position.set(0, 0.14, 0.66);
            rig.headOpen.add(bridge);

            // 經典面罩模式：不透明潮黑墨鏡
            rig.headMask.add(rig.headOpen.clone());
            [-1, 1].forEach((dir) => {
                const dark = new THREE.Mesh(box, tigerDarkLens);
                dark.scale.set(0.74, 0.46, 0.08);
                dark.position.set(dir * 0.44, 0.12, 0.68);
                rig.headMask.add(dark);
            });

            // 胸前 3D 旋轉黃金虎王項鍊墜飾
            const chain = new THREE.Mesh(torusThin, superGold);
            chain.scale.set(0.48, 0.48, 0.48);
            chain.position.y = 0.22;
            rig.chest.add(chain);
            const medallion = new THREE.Mesh(octa, superGold);
            medallion.scale.set(0.32, 0.32, 0.14);
            medallion.position.set(0, -0.22, 0.16);
            rig.chest.add(medallion);
            rig.animParts.tigerMedallion = medallion;

            // 必殺特效（指定姿勢觸發：3D 彩虹旋轉派對音律光環 + 8 顆浮空金星）
            const partyStars = [];
            for (let i = 0; i < 8; i++) {
                const st = new THREE.Mesh(octa, i % 2 === 0 ? superGold : sailorPink);
                st.scale.set(16, 16, 16);
                rig.specialFX.add(st);
                partyStars.push(st);
            }
            const partyRing = new THREE.Mesh(torusThin, rainbowRing);
            rig.specialFX.add(partyRing);
            rig.animParts.partyStars = partyStars;
            rig.animParts.partyRing = partyRing;
        }

        /**
         * 每幀同步所有 1~12 位玩家的 3D 裝甲位置／旋轉／縮放，並僅於「觸發指定姿勢」時展現 3D 必殺大招！
         */
        render(t, pxPlayers, options = {}) {
            if (!this.available) return;
            const faceClearMode = options.faceClearMode !== false;
            const intensity = options.fxIntensity || 1;

            // 彩虹材質色相動態變化
            this.mats.rainbowRing.color.setHSL((t * 0.35) % 1, 0.95, 0.58);
            this.mats.rainbowRing.emissive.setHSL((t * 0.35) % 1, 0.95, 0.42);

            for (let i = 0; i < this.slotPools.length; i++) {
                const slot = this.slotPools[i];
                const entry = pxPlayers[i];
                if (!entry) {
                    slot.root.visible = false;
                    continue;
                }

                const { player, hero, px, isSpecialActive } = entry;
                if (slot.currentHeroId !== hero.id || !slot.rig) {
                    if (slot.rig) slot.root.remove(slot.rig.root);
                    slot.rig = this._buildHeroRig(hero.id);
                    slot.root.add(slot.rig.root);
                    slot.currentHeroId = hero.id;
                }

                slot.root.visible = true;
                const rig = slot.rig;
                const hr = Math.max(16, px.headRadius);
                const tw = Math.max(36, px.torsoWidth);
                const sc = Math.max(0.42, Math.min(1.15, player.scaleHint || 1));

                // 露臉模式 vs 經典面罩
                rig.headOpen.visible = faceClearMode;
                rig.headMask.visible = !faceClearMode;

                // 頭部同步（3D 立體微動 + 隨真實歪頭旋轉）
                const hw = this._pxToWorld(px.headCenter.x, px.headCenter.y);
                const yaw = Math.sin(t * 1.4 + i) * 0.08;
                [rig.headOpen, rig.headMask].forEach((hg) => {
                    hg.position.set(hw.x, hw.y, 80);
                    hg.scale.set(hr, hr, hr);
                    hg.rotation.set(0.06, yaw, -px.headTilt);
                });

                // 胸口同步
                const cw = this._pxToWorld(px.chestCenter.x, px.chestCenter.y);
                rig.chest.position.set(cw.x, cw.y, 65);
                rig.chest.scale.set(tw * 0.56, tw * 0.56, tw * 0.56);
                rig.chest.rotation.set(0.05, yaw * 0.6, -px.headTilt * 0.4);

                // 腰部同步
                const ww = this._pxToWorld(px.waistCenter.x, px.waistCenter.y);
                rig.waist.position.set(ww.x, ww.y, 60);
                rig.waist.scale.set(tw * 0.54, tw * 0.54, tw * 0.54);

                // 雙肩同步
                const lsW = this._pxToWorld(px.joints.leftShoulder.x, px.joints.leftShoulder.y);
                const rsW = this._pxToWorld(px.joints.rightShoulder.x, px.joints.rightShoulder.y);
                rig.leftShoulder.position.set(lsW.x, lsW.y, 55);
                rig.leftShoulder.scale.set(tw * 0.5, tw * 0.5, tw * 0.5);
                rig.rightShoulder.position.set(rsW.x, rsW.y, 55);
                rig.rightShoulder.scale.set(tw * 0.5, tw * 0.5, tw * 0.5);

                // 雙手同步
                const lwW = this._pxToWorld(px.joints.leftWrist.x, px.joints.leftWrist.y);
                const rwW = this._pxToWorld(px.joints.rightWrist.x, px.joints.rightWrist.y);
                rig.leftHand.position.set(lwW.x, lwW.y, 90);
                rig.leftHand.scale.set(tw * 0.46, tw * 0.46, tw * 0.46);
                rig.rightHand.position.set(rwW.x, rwW.y, 90);
                rig.rightHand.scale.set(tw * 0.46, tw * 0.46, tw * 0.46);

                // 背後披風同步
                const smW = this._pxToWorld(px.shoulderMid.x, px.shoulderMid.y);
                rig.backCape.position.set(smW.x, smW.y, -40);
                rig.backCape.scale.set(tw * 0.72, px.torsoHeight * 0.65, tw * 0.5);

                // 常駐微動畫（反應爐自轉、分體披風雙翼飄動、水晶轉動、腰帶渦輪）
                if (rig.animParts.hudRing) rig.animParts.hudRing.rotation.z = Math.sin(t * 2.2) * 0.25;
                if (rig.animParts.turbine) rig.animParts.turbine.rotation.z = t * (isSpecialActive ? 6.5 : 1.8);
                if (rig.animParts.haloStar) rig.animParts.haloStar.rotation.y = t * 2.2;
                if (rig.animParts.crystal) rig.animParts.crystal.rotation.y = t * 2.5;
                if (rig.animParts.riderRotor) rig.animParts.riderRotor.rotation.z = t * (isSpecialActive ? 14 : 3.5);
                if (rig.animParts.tigerMedallion) rig.animParts.tigerMedallion.rotation.y = t * 2.4;

                if (rig.animParts.capeWings) {
                    const amp = isSpecialActive ? 0.36 : 0.16;
                    rig.animParts.capeWings.forEach(({ mesh, base, dir }) => {
                        const posAttr = mesh.geometry.attributes.position;
                        for (let v = 0; v < posAttr.count; v++) {
                            const bx = base[v * 3];
                            const by = base[v * 3 + 1];
                            const fall = Math.max(0, 1.35 - by) * 0.42;
                            posAttr.setZ(v, Math.sin(t * 7.5 + bx * 2.8 + by * 1.9 + dir) * amp * fall);
                        }
                        posAttr.needsUpdate = true;
                    });
                }

                // === 核心設計：只有比出「指定姿勢」或大招爆發期間才開啟 3D 必殺大招特效！ ===
                rig.specialFX.visible = Boolean(isSpecialActive);
                if (isSpecialActive) {
                    this._updateSpecialFX3D(rig, hero.id, t, px, lwW, rwW, cw, hw, tw, hr, sc * intensity);
                }
            }

            this.renderer.render(this.scene, this.camera);
        }

        _updateSpecialFX3D(rig, heroId, t, px, lwW, rwW, cw, hw, tw, hr, scale) {
            const p = rig.animParts;

            if (heroId === 'ironman' && p.ironBeams) {
                const leW = this._pxToWorld(px.joints.leftElbow.x, px.joints.leftElbow.y);
                const reW = this._pxToWorld(px.joints.rightElbow.x, px.joints.rightElbow.y);
                const pairs = [[lwW, leW], [rwW, reW]];
                pairs.forEach(([wPos, ePos], idx) => {
                    const b = p.ironBeams[idx];
                    b.position.set(wPos.x, wPos.y, 110);
                    const angle = Math.atan2(wPos.y - ePos.y, wPos.x - ePos.x) - Math.PI * 0.5;
                    b.rotation.set(0, 0, angle);
                    b.scale.set(scale, scale * (0.92 + Math.sin(t * 22 + idx) * 0.14), scale);
                });
            } else if (heroId === 'superman' && p.superLasers) {
                const lEye = this._pxToWorld(px.leftEye.x, px.leftEye.y);
                const rEye = this._pxToWorld(px.rightEye.x, px.rightEye.y);
                [lEye, rEye].forEach((ep, idx) => {
                    const dir = idx === 0 ? -1 : 1;
                    const l = p.superLasers[idx];
                    l.position.set(ep.x + dir * hr * 0.34, ep.y, 115);
                    l.rotation.set(0, 0, dir * -0.58 + Math.sin(t * 18) * 0.04);
                    l.scale.set(scale, scale, scale);
                });
                const topW = lwW.y > rwW.y ? lwW : rwW;
                p.sonicRings.forEach((sr, idx) => {
                    const phase = (t * 2.2 + idx * 0.5) % 1;
                    sr.position.set(topW.x, topW.y - phase * 110 * scale, 105);
                    const rad = (26 + phase * 95) * scale;
                    sr.scale.set(rad, rad, rad);
                });
            } else if (heroId === 'kong' && p.kongRings) {
                p.kongRings.forEach((rk, idx) => {
                    const phase = (t * 1.9 + idx * 0.5) % 1;
                    rk.position.set(cw.x, cw.y, 95);
                    const rad = (34 + phase * 185) * scale;
                    rk.scale.set(rad, rad, rad * 0.6);
                    rk.rotation.z = t * (idx === 0 ? 2 : -2);
                });
                p.kongRocks.forEach((rock, k) => {
                    const a = (k / 8) * Math.PI * 2 + t * 2.2;
                    const rad = (tw * 1.25 + Math.sin(t * 5 + k) * 20) * scale;
                    rock.position.set(cw.x + Math.cos(a) * rad, cw.y + Math.sin(a) * rad * 0.85, 105);
                    rock.rotation.set(t * 3 + k, t * 2.5, k);
                });
            } else if (heroId === 'sailormoon' && p.sailorWand) {
                const wandPos = rwW.y >= lwW.y ? rwW : lwW;
                p.sailorWand.position.set(wandPos.x, wandPos.y, 120);
                p.sailorWand.rotation.set(0.15, t * 2.4, Math.sin(t * 4) * 0.14);
                p.sailorWand.scale.set(scale, scale, scale);
                // 土星式水平傾斜環繞胸腰下方，絕不切過臉部！
                p.sailorRings.forEach((mr, idx) => {
                    mr.position.set(cw.x, cw.y - tw * (0.28 + idx * 0.25), 95);
                    const rad = tw * (1.12 + idx * 0.2);
                    mr.scale.set(rad, rad, rad);
                    mr.rotation.set(1.28, Math.sin(t * 2.5 + idx) * 0.18, t * (idx === 0 ? 2.4 : -2.0));
                });
            } else if (heroId === 'saiyan' && p.kameOrb) {
                const midX = (lwW.x + rwW.x) * 0.5;
                const midY = (lwW.y + rwW.y) * 0.5;
                p.kameOrb.position.set(midX, midY, 130);
                const pulse = scale * (0.95 + Math.sin(t * 20) * 0.12);
                p.kameOrb.scale.set(pulse, pulse, pulse);
                p.kameOrb.rotation.set(t * 3.2, t * 4.5, t * 2.1);
            } else if (heroId === 'ninja' && p.rasengan) {
                p.rasengan.position.set(rwW.x, rwW.y, 125);
                p.rasengan.scale.set(scale, scale, scale);
                p.rasengan.rotation.set(t * 6.5, t * 8.2, t * 4.8);
                p.ninjaOrbit.forEach((pt, i) => {
                    const a = (i / 6) * Math.PI * 2 + t * 3.2;
                    const rad = tw * 1.3;
                    pt.position.set(cw.x + Math.cos(a) * rad, cw.y + Math.sin(a) * rad * 0.65, 110);
                    pt.rotation.set(t * 5, t * 4, a);
                });
            } else if (heroId === 'rider' && p.riderRings) {
                // 水平傾斜土星雙環，環繞於腰胸之間不擋臉
                p.riderRings.forEach((pr, idx) => {
                    pr.position.set(cw.x, cw.y - tw * 0.32, 100);
                    const rad = tw * (1.18 + idx * 0.16);
                    pr.scale.set(rad, rad, rad);
                    pr.rotation.set(1.25, idx === 0 ? 0.28 : -0.28, t * (idx === 0 ? 3.2 : -2.8));
                });
            } else if (heroId === 'chilltiger' && p.partyStars) {
                p.partyRing.position.set(cw.x, cw.y, 95);
                p.partyRing.scale.set(tw * 1.4, tw * 1.4, tw * 1.4);
                p.partyRing.rotation.set(1.2, t * 2.5, t * 1.2);
                p.partyStars.forEach((st, i) => {
                    const a = (i / 8) * Math.PI * 2 + t * 2.4;
                    const rad = tw * 1.45;
                    st.position.set(cw.x + Math.cos(a) * rad, cw.y + Math.sin(a) * rad * 0.85, 115);
                    st.rotation.set(t * 3, t * 4, i);
                });
            }
        }
    }

    global.Hero3DEngine = Hero3DEngine;
})(window);
