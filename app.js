document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // DOM Elements
    // ==========================================
    const canvas = document.getElementById('starfield');
    const appContainer = document.getElementById('app-container');
    const appHeader = document.getElementById('app-header');
    const settingsCard = document.getElementById('settings-card');
    const searchCard = document.getElementById('search-card');
    const foodInput = document.getElementById('food-input');
    const searchBtn = document.getElementById('search-btn');
    const clockDisplay = document.getElementById('clock-display');
    const statusText = document.getElementById('status-text');
    const demoMode = document.getElementById('demo-mode');
    const startTimeInput = document.getElementById('start-time');
    const endTimeInput = document.getElementById('end-time');
    const resultPanel = document.getElementById('result-panel');
    const restoreBtn = document.getElementById('restore-btn');
    const presetBtns = document.querySelectorAll('.preset-btn');
    const searchInputWrapper = document.getElementById('search-input-wrapper');
    const deliveryLink = document.getElementById('delivery-link');

    // ==========================================
    // Dynamic Lexical Risk Classifier Configurations & Coping Advices
    // ==========================================
    const SAFE_ROOTS = ["샐러드", "닭가슴살", "오이", "토마토", "곤약", "두부", "물", "제로", "바나나"];
    const HIGH_RISK_KEYWORDS = ["치킨", "피자", "족발", "마라", "떡볶이", "삼겹살", "곱창", "라면", "버거", "튀김", "구이", "볶음", "짜장", "짬뽕", "엽떡", "닭발", "막창", "보쌈"];
    const MEDIUM_RISK_KEYWORDS = ["돈까스", "찌개", "탕", "전", "부침", "와플", "케이크", "도넛", "빵", "부대찌개", "탕수육", "양꼬치", "부침개", "치즈볼", "핫도그"];
    const CAUTION_KEYWORDS = ["초밥", "우동", "국수", "김밥", "만두", "샤브", "카레", "파스타", "샌드위치", "타코", "떡만두국"];

    const COPING_ADVICES = [
        { title: "💦 물 500ml 원샷!", desc: "물배를 채우면 야식 생각이 싹 달아납니다." },
        { title: "🏋️ 스쿼트 30회 실시", desc: "허벅지를 단련하여 식욕을 극복하세요!" },
        { title: "🦷 즉시 양치질하기", desc: "치약의 강한 향이 배달 욕구를 물리칩니다." },
        { title: "🥗 대안: 방울토마토", desc: "정 배고프면 물이나 채소류로 후퇴하세요." },
        { title: "💤 지금 바로 꿀잠자기", desc: "가장 확실하고 저렴한 다이어트 수단!" }
    ];

    // ==========================================
    // App State Configuration
    // ==========================================
    let isDefenseActive = false;
    let isEvading = false;
    let isZeroGravity = false;
    
    // Level 2 Evasion variables
    let evadeX1 = 0, evadeY1 = 0;
    let evadeX2 = 0, evadeY2 = 0;
    let evadeX3 = 0, evadeY3 = 0;
    let evadeX4 = 0, evadeY4 = 0;
    let mouseX = 0, mouseY = 0;
    let evadeTimer = null;

    // Level 3 Physics variables
    let physicsBodies = [];
    let animationFrameId = null;
    let originalLayouts = new Map(); // Store pre-gravity styles
    let isResetting = false;

    // Track mouse coordinates globally for repulsion
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        if (isEvading && !isZeroGravity) {
            handleEvadeRepulsion();
        }
    });

    // ==========================================
    // 1. Background Starfield Animation
    // ==========================================
    const ctx = canvas.getContext('2d');
    let stars = [];
    const numStars = 180;
    let starSpeed = 0.8;
    let targetSpeed = 0.8;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Initialize stars in 3D-like space
    for (let i = 0; i < numStars; i++) {
        stars.push({
            x: (Math.random() - 0.5) * canvas.width * 2,
            y: (Math.random() - 0.5) * canvas.height * 2,
            z: Math.random() * canvas.width,
            color: `rgba(255, 255, 255, ${0.2 + Math.random() * 0.8})`,
            size: 0.5 + Math.random() * 1.5
        });
    }

    function drawStarfield() {
        ctx.fillStyle = 'rgba(7, 5, 15, 0.2)'; // trail effect
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Smoothly transition speed
        starSpeed += (targetSpeed - starSpeed) * 0.05;

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        stars.forEach(star => {
            star.z -= starSpeed;

            // Reset star when it flies past screen/viewer
            if (star.z <= 0) {
                star.z = canvas.width;
                star.x = (Math.random() - 0.5) * canvas.width * 2;
                star.y = (Math.random() - 0.5) * canvas.height * 2;
            }

            // Project 3D coordinate to 2D
            const k = 120 / star.z;
            const px = star.x * k + centerX;
            const py = star.y * k + centerY;

            if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
                const size = star.size * k;
                ctx.beginPath();
                ctx.fillStyle = star.color;
                ctx.arc(px, py, size, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        requestAnimationFrame(drawStarfield);
    }
    
    drawStarfield();

    // ==========================================
    // 2. Time-Lock Engine
    // ==========================================
    function checkTimeLock() {
        const now = new Date();
        const ch = now.getHours();
        const cm = now.getMinutes();
        const cs = now.getSeconds();

        // Update clock UI
        const pad = (n) => String(n).padStart(2, '0');
        clockDisplay.textContent = `${pad(ch)}:${pad(cm)}:${pad(cs)}`;

        // Verify lock status
        let active = false;

        if (demoMode.checked) {
            active = true;
        } else {
            const startStr = startTimeInput.value;
            const endStr = endTimeInput.value;

            if (startStr && endStr) {
                const [sh, sm] = startStr.split(':').map(Number);
                const [eh, em] = endStr.split(':').map(Number);

                const currMin = ch * 60 + cm;
                const startMin = sh * 60 + sm;
                const endMin = eh * 60 + em;

                if (startMin > endMin) {
                    // Overnight range (e.g. 22:00 ~ 06:00)
                    active = (currMin >= startMin || currMin <= endMin);
                } else {
                    // Standard daytime range
                    active = (currMin >= startMin && currMin <= endMin);
                }
            }
        }

        isDefenseActive = active;

        if (active) {
            document.body.classList.add('defense-active');
            statusText.textContent = "DEFENDING";
        } else {
            document.body.classList.remove('defense-active');
            statusText.textContent = "STANDBY";
            
            // If defense expires while evading or zero-g, restore things
            if (isEvading) stopEvadeMode();
        }

        // Save settings dynamically to extension storage if available
        saveSettings();
    }

    // Helper to save settings to Chrome extension storage
    function saveSettings() {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({
                isDemoMode: demoMode.checked,
                startTime: startTimeInput.value,
                endTime: endTimeInput.value
            });
        }
    }

    // Run clock loop
    setInterval(checkTimeLock, 1000);
    
    // Load from storage if running inside Chrome Extension
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['isDemoMode', 'startTime', 'endTime'], (result) => {
            if (result.isDemoMode !== undefined) demoMode.checked = result.isDemoMode;
            if (result.startTime !== undefined) startTimeInput.value = result.startTime;
            if (result.endTime !== undefined) endTimeInput.value = result.endTime;
            checkTimeLock();
        });
    } else {
        checkTimeLock();
    }

    // Check if redirected from Chrome Extension interception
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('intercepted') === 'true') {
        setTimeout(() => {
            triggerLevel1Tremble();
            
            // Highlight search card with a violent border-flash
            searchCard.style.borderColor = 'rgba(244, 63, 94, 0.8)';
            setTimeout(() => {
                searchCard.style.borderColor = '';
            }, 2000);
        }, 600);
    }

    // Setup presets
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            startTimeInput.value = btn.dataset.start;
            endTimeInput.value = btn.dataset.end;
            checkTimeLock();
            saveSettings();
        });
    });

    demoMode.addEventListener('change', () => {
        checkTimeLock();
        saveSettings();
    });
    startTimeInput.addEventListener('change', () => {
        checkTimeLock();
        saveSettings();
    });
    endTimeInput.addEventListener('change', () => {
        checkTimeLock();
        saveSettings();
    });

    // ==========================================
    // 3. Search & Input Handling
    // ==========================================
    function parseFoodRisk(input) {
        const query = input.trim();
        if (!query) return 0;

        // Safe roots override everything
        if (SAFE_ROOTS.some(root => query.includes(root))) {
            return 0;
        }

        // High risk keywords
        if (HIGH_RISK_KEYWORDS.some(word => query.includes(word))) {
            return 3;
        }

        // Medium risk keywords
        if (MEDIUM_RISK_KEYWORDS.some(word => query.includes(word))) {
            return 2;
        }

        // Caution risk keywords
        if (CAUTION_KEYWORDS.some(word => query.includes(word))) {
            return 1;
        }

        // Fallback for unknown foods: if defense is active, classify as Level 2
        if (isDefenseActive) {
            return 2;
        }

        return 0;
    }

    function checkSafeFood(input) {
        const query = input.trim();
        return SAFE_ROOTS.some(root => query.includes(root));
    }

    function detectPreSearchRisk(text) {
        const query = text.trim();
        if (!query) return 0;

        // Safe roots bypass
        if (SAFE_ROOTS.some(root => query.includes(root))) {
            return 0;
        }

        // Check prefix or inclusion for known risks
        if (HIGH_RISK_KEYWORDS.some(word => query.includes(word) || word.startsWith(query))) {
            return 3;
        }
        if (MEDIUM_RISK_KEYWORDS.some(word => query.includes(word) || word.startsWith(query))) {
            return 2;
        }
        if (CAUTION_KEYWORDS.some(word => query.includes(word) || word.startsWith(query))) {
            return 1;
        }

        return 0;
    }

    function handleSearch() {
        if (isZeroGravity || isResetting) return;

        const inputVal = foodInput.value.trim();
        if (!inputVal) return;

        // Hide old results
        resultPanel.classList.remove('show');
        resultPanel.innerHTML = '';

        // Determine behavior based on defense state
        if (isDefenseActive) {
            const riskLevel = parseFoodRisk(inputVal);

            if (riskLevel === 3) {
                // LEVEL 3: Zero-Gravity collapse intervention
                triggerLevel3Antigravity();
            } else if (riskLevel === 2) {
                // LEVEL 2: Mouse Evasion intervention
                triggerLevel2Evade();
            } else if (riskLevel === 1) {
                // LEVEL 1: Trembling vibration intervention
                triggerLevel1Tremble();
            } else {
                // Safe choice or unlisted food search
                displaySearchSuccess(inputVal);
            }
        } else {
            // Defense standby: display normal mock search results
            displaySearchSuccess(inputVal);
        }
    }

    function displaySearchSuccess(food) {
        const isSafe = checkSafeFood(food);
        
        let cardHtml = '';
        if (isSafe) {
            const query = encodeURIComponent(food);
            cardHtml = `
                <div class="result-card">
                    <div class="result-title">🥦 안전 식단 통과</div>
                    <div class="result-text">"${food}"은(는) 수분과 비타민이 풍부하며 야간에 섭취해도 체중 증가 리스크가 현저히 낮은 음식입니다. 현명한 대안 선택입니다!</div>
                    <a href="https://search.shopping.naver.com/search/all?query=${query}" target="_blank" class="safe-order-btn">🥗 네이버 쇼핑에서 ${food} 바로 주문하기</a>
                </div>
            `;
        } else {
            cardHtml = `
                <div class="result-card" style="background: rgba(6, 182, 212, 0.05); border-color: rgba(6, 182, 212, 0.2);">
                    <div class="result-title" style="color: var(--accent-cyan);">🔍 일반 메뉴 검색</div>
                    <div class="result-text">"${food}" 검색 결과가 준비되었습니다. (야식 방어선 범위 외 또는 허용 가능 식단으로 안전합니다.)</div>
                </div>
            `;
        }
        
        resultPanel.innerHTML = cardHtml;
        resultPanel.classList.add('show');
    }

    searchBtn.addEventListener('click', handleSearch);
    
    foodInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // Real-time keypress listener for pre-search validation
    foodInput.addEventListener('input', () => {
        if (!isDefenseActive || isZeroGravity || isResetting) return;
        
        const val = foodInput.value.trim();
        if (!val) {
            if (isEvading) stopEvadeMode();
            searchCard.classList.remove('tremble-active');
            return;
        }

        // Use pre-search prefix detector
        const risk = detectPreSearchRisk(val);
        
        if (risk >= 2) {
            triggerLevel2Evade();
            searchCard.classList.add('tremble-active');
        } else if (risk === 1) {
            searchCard.classList.add('tremble-active');
            if (isEvading) stopEvadeMode();
        } else {
            searchCard.classList.remove('tremble-active');
            if (isEvading) stopEvadeMode();
        }
    });

    // Hijack delivery button redirects
    deliveryLink.addEventListener('click', (e) => {
        if (isDefenseActive) {
            e.preventDefault();
            const food = foodInput.value.trim();
            if (food && checkSafeFood(food)) {
                // Safe food: Naver Shopping with search query
                const query = encodeURIComponent(food);
                window.open(`https://search.shopping.naver.com/search/all?query=${query}`, '_blank');
            } else {
                // Unsafe food: Redirect to RankingDak healthy shopping mall
                window.open('https://www.rankingdak.com', '_blank');
            }
        }
    });

    // ==========================================
    // 4. Physical Intervention Engine
    // ==========================================

    // ----- [LEVEL 1: Tremble] -----
    function triggerLevel1Tremble() {
        searchCard.classList.add('tremble-active');
        foodInput.classList.add('tremble-active');
        searchBtn.classList.add('tremble-active');
        
        setTimeout(() => {
            searchCard.classList.remove('tremble-active');
            foodInput.classList.remove('tremble-active');
            searchBtn.classList.remove('tremble-active');
            
            // Silently clear input as a physical reset
            foodInput.value = '';
        }, 1800);
    }

    // ----- [LEVEL 2: Evade (Mouse Repulsion)] -----
    function triggerLevel2Evade() {
        if (isEvading) return;
        isEvading = true;
        isResetting = false;
        
        // Reset translate variables
        evadeX1 = 0; evadeY1 = 0;
        evadeX2 = 0; evadeY2 = 0;
        evadeX3 = 0; evadeY3 = 0;
        evadeX4 = 0; evadeY4 = 0;

        searchInputWrapper.classList.add('evading-element');
        searchBtn.classList.add('evading-element');
        deliveryLink.classList.add('evading-element');
        searchCard.classList.add('evading-element');

        // Show the Restore/Cancel button
        restoreBtn.classList.add('show');
        restoreBtn.setAttribute('aria-hidden', 'false');
        restoreBtn.textContent = '🔄 다시 돌아가기 (회피 중단)';

        // Start continuous animation evasion loop
        requestAnimationFrame(evadeLoop);

        // Continuous evasion: Runs indefinitely until cleared or manually cancelled
        if (evadeTimer) clearTimeout(evadeTimer);
    }

    function stopEvadeMode() {
        isEvading = false;
        if (evadeTimer) clearTimeout(evadeTimer);

        searchInputWrapper.classList.remove('evading-element');
        searchBtn.classList.remove('evading-element');
        deliveryLink.classList.remove('evading-element');
        searchCard.classList.remove('evading-element');
        
        // Stop trembling vibration
        searchCard.classList.remove('tremble-active');
        foodInput.classList.remove('tremble-active');
        searchBtn.classList.remove('tremble-active');

        // Hide return button if zero-g is not active
        if (!isZeroGravity) {
            restoreBtn.classList.remove('show');
            restoreBtn.setAttribute('aria-hidden', 'true');
        }

        // Smoothly return elements to base coordinate
        searchInputWrapper.style.transform = 'translate(0px, 0px)';
        searchBtn.style.transform = 'translate(0px, 0px)';
        deliveryLink.style.transform = 'translate(0px, 0px)';
        searchCard.style.transform = 'translate(0px, 0px)';
        
        evadeX1 = 0; evadeY1 = 0;
        evadeX2 = 0; evadeY2 = 0;
        evadeX3 = 0; evadeY3 = 0;
        evadeX4 = 0; evadeY4 = 0;
    }

    function evadeLoop() {
        if (isEvading && !isZeroGravity) {
            handleEvadeRepulsion();
            requestAnimationFrame(evadeLoop);
        }
    }

    function handleEvadeRepulsion() {
        const threshold = 120; // Repel activation threshold radius (px)
        const text = foodInput.value.trim();
        const preRisk = detectPreSearchRisk(text);
        const jitter = preRisk >= 2 ? 9 : (preRisk === 1 ? 4 : 0);
        
        // Target 1: Search Input Wrapper
        evadeX1 *= 0.92; // friction decay
        evadeY1 *= 0.92;
        if (jitter > 0) {
            evadeX1 += (Math.random() - 0.5) * jitter;
            evadeY1 += (Math.random() - 0.5) * jitter;
        }
        const rect1 = searchInputWrapper.getBoundingClientRect();
        const center1X = rect1.left - evadeX1 + rect1.width / 2;
        const center1Y = rect1.top - evadeY1 + rect1.height / 2;
        
        let dx1 = center1X - mouseX;
        let dy1 = center1Y - mouseY;
        let dist1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

        if (dist1 < threshold) {
            const force = (threshold - dist1) / threshold;
            evadeX1 += (dx1 / (dist1 || 1)) * force * 14;
            evadeY1 += (dy1 / (dist1 || 1)) * force * 14;
        }
        evadeX1 = Math.max(-180, Math.min(180, evadeX1));
        evadeY1 = Math.max(-120, Math.min(120, evadeY1));
        searchInputWrapper.style.transform = `translate(${evadeX1}px, ${evadeY1}px)`;

        // Target 2: Search Button
        evadeX2 *= 0.92;
        evadeY2 *= 0.92;
        if (jitter > 0) {
            evadeX2 += (Math.random() - 0.5) * jitter;
            evadeY2 += (Math.random() - 0.5) * jitter;
        }
        const rect2 = searchBtn.getBoundingClientRect();
        const center2X = rect2.left - evadeX2 + rect2.width / 2;
        const center2Y = rect2.top - evadeY2 + rect2.height / 2;
        
        let dx2 = center2X - mouseX;
        let dy2 = center2Y - mouseY;
        let dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        if (dist2 < threshold) {
            const force = (threshold - dist2) / threshold;
            evadeX2 += (dx2 / (dist2 || 1)) * force * 16;
            evadeY2 += (dy2 / (dist2 || 1)) * force * 16;
        }
        evadeX2 = Math.max(-200, Math.min(200, evadeX2));
        evadeY2 = Math.max(-150, Math.min(150, evadeY2));
        searchBtn.style.transform = `translate(${evadeX2}px, ${evadeY2}px)`;

        // Target 3: Delivery Redirect Link
        evadeX3 *= 0.92;
        evadeY3 *= 0.92;
        if (jitter > 0) {
            evadeX3 += (Math.random() - 0.5) * jitter;
            evadeY3 += (Math.random() - 0.5) * jitter;
        }
        const rect3 = deliveryLink.getBoundingClientRect();
        const center3X = rect3.left - evadeX3 + rect3.width / 2;
        const center3Y = rect3.top - evadeY3 + rect3.height / 2;
        
        let dx3 = center3X - mouseX;
        let dy3 = center3Y - mouseY;
        let dist3 = Math.sqrt(dx3 * dx3 + dy3 * dy3);

        if (dist3 < threshold) {
            const force = (threshold - dist3) / threshold;
            evadeX3 += (dx3 / (dist3 || 1)) * force * 15;
            evadeY3 += (dy3 / (dist3 || 1)) * force * 15;
        }
        evadeX3 = Math.max(-200, Math.min(200, evadeX3));
        evadeY3 = Math.max(-150, Math.min(150, evadeY3));
        deliveryLink.style.transform = `translate(${evadeX3}px, ${evadeY3}px)`;

        // Target 4: Entire Search Card (Wild repulsion)
        evadeX4 *= 0.92;
        evadeY4 *= 0.92;
        if (jitter > 0) {
            evadeX4 += (Math.random() - 0.5) * jitter;
            evadeY4 += (Math.random() - 0.5) * jitter;
        }
        const rect4 = searchCard.getBoundingClientRect();
        const center4X = rect4.left - evadeX4 + rect4.width / 2;
        const center4Y = rect4.top - evadeY4 + rect4.height / 2;
        
        let dx4 = center4X - mouseX;
        let dy4 = center4Y - mouseY;
        let dist4 = Math.sqrt(dx4 * dx4 + dy4 * dy4);
        const cardThreshold = threshold + 60;

        if (dist4 < cardThreshold) {
            const force = (cardThreshold - dist4) / cardThreshold;
            evadeX4 += (dx4 / (dist4 || 1)) * force * 12;
            evadeY4 += (dy4 / (dist4 || 1)) * force * 12;
        }
        evadeX4 = Math.max(-200, Math.min(200, evadeX4));
        evadeY4 = Math.max(-140, Math.min(140, evadeY4));
        searchCard.style.transform = `translate(${evadeX4}px, ${evadeY4}px)`;
    }

    // ==========================================
    // Phase 5: Alarm Siren Sound & Warning Storm
    // ==========================================
    let audioCtx = null;
    let alarmInterval = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Initialize AudioContext on first user action to bypass browser blocks
    document.addEventListener('click', initAudio, { once: true });
    document.addEventListener('keydown', initAudio, { once: true });

    function playAlarmSound() {
        initAudio();
        if (!audioCtx) return;

        stopAlarmSound();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        osc.frequency.setValueAtTime(600, now);
        
        let high = false;
        alarmInterval = setInterval(() => {
            if (!audioCtx) return;
            const t = audioCtx.currentTime;
            osc.frequency.exponentialRampToValueAtTime(high ? 600 : 1200, t + 0.15);
            high = !high;
        }, 180);

        gain.gain.setValueAtTime(0.12, now);
        osc.start(now);

        window.activeAlarmOsc = osc;
        window.activeAlarmGain = gain;
    }

    function stopAlarmSound() {
        if (alarmInterval) {
            clearInterval(alarmInterval);
            alarmInterval = null;
        }
        if (window.activeAlarmOsc) {
            try {
                window.activeAlarmOsc.stop();
                window.activeAlarmOsc.disconnect();
            } catch(e) {}
            window.activeAlarmOsc = null;
        }
        if (window.activeAlarmGain) {
            try {
                window.activeAlarmGain.disconnect();
            } catch(e) {}
            window.activeAlarmGain = null;
        }
    }

    function spawnWarningStorm() {
        const warnings = [
            "야식 금지!!! ❌",
            "내일 아침 후회한다! 😭",
            "살 찌는 소리가 들려요 🐷",
            "정신 차리세요!!! ⚡",
            "물이나 한 컵 드세요 💦",
            "의지력 부족! ⚠️",
            "배달앱을 삭제하십시오 📱",
            "치킨은 내일 낮에 드세요 🍗",
            "당장 자러 가세요 💤"
        ];
        
        const container = document.getElementById('warnings-container');
        if (!container) return;
        container.innerHTML = '';

        const W = window.innerWidth;
        const H = window.innerHeight;

        for (let i = 0; i < 8; i++) {
            const text = warnings[Math.floor(Math.random() * warnings.length)];
            const badge = document.createElement('div');
            badge.className = 'floating-warning';
            badge.textContent = text;
            container.appendChild(badge);

            const startX = Math.random() * (W - 200);
            const startY = Math.random() * (H - 80);

            badge.style.left = '0px';
            badge.style.top = '0px';

            physicsBodies.push({
                element: badge,
                x: startX,
                y: startY,
                width: badge.offsetWidth || 180,
                height: 40,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                angle: (Math.random() - 0.5) * 0.5,
                va: (Math.random() - 0.5) * 0.08,
                opacity: 1,
                originalX: startX,
                originalY: startY,
                isSpawnedCoping: true
            });
        }
    }

    // Fetch BSOD components
    const bsodOverlay = document.getElementById('bsod-overlay');
    const bsodFoodName = document.getElementById('bsod-food-name');
    const bsodProgressPercent = document.getElementById('bsod-progress-percent');
    const bsodProgressFill = document.getElementById('bsod-progress-fill');
    const bsodResetBtn = document.getElementById('bsod-reset-btn');

    // ----- [LEVEL 3: Zero Gravity Collapse] -----
    function triggerLevel3Antigravity() {
        if (isZeroGravity) return;
        isZeroGravity = true;
        isResetting = false;

        // Cancel level 2 if active
        if (isEvading) stopEvadeMode();

        // 1. Play alert audio sirens
        playAlarmSound();

        // 2. Add screen siren color tint animations
        document.body.classList.add('siren-active');

        // Speed up background space stars
        targetSpeed = 18.0;
        document.body.classList.add('space-hyperdrive');

        // We float App Header, Settings Card, Search Card, and float the Delivery Button separately!
        const itemsToFloat = [appHeader, settingsCard, searchCard, deliveryLink];
        physicsBodies = [];
        originalLayouts.clear();

        // Clean up any old cards
        document.querySelectorAll('.coping-card').forEach(el => el.remove());
        const warningsContainer = document.getElementById('warnings-container');
        if (warningsContainer) warningsContainer.innerHTML = '';

        // Freeze elements exactly where they currently reside on screen
        itemsToFloat.forEach((item, index) => {
            const rect = item.getBoundingClientRect();
            
            // Store original styles for reinstatement later
            originalLayouts.set(item, {
                position: item.style.position,
                left: item.style.left,
                top: item.style.top,
                width: item.style.width,
                height: item.style.height,
                opacity: item.style.opacity,
                transform: item.style.transform,
                pointerEvents: item.style.pointerEvents
            });

            // Set fixed coordinates based on screen location
            item.style.width = `${rect.width}px`;
            item.style.height = `${rect.height}px`;
            item.style.left = '0px';
            item.style.top = '0px';
            item.style.pointerEvents = 'none';
            item.classList.add('antigravity-active');

            // Physics initialization details
            physicsBodies.push({
                element: item,
                x: rect.left,
                y: rect.top,
                width: rect.width,
                height: rect.height,
                vx: (Math.random() - 0.5) * 4,
                vy: -1.5 - Math.random() * 2,
                angle: 0,
                va: (Math.random() - 0.5) * 0.03,
                opacity: 1,
                originalX: rect.left,
                originalY: rect.top,
                isSpawnedCoping: false
            });
        });

        // Spawn drifting warning badges
        spawnWarningStorm();

        // DYNAMICALLY SPAWN COPING CARDS Floating in Zero Gravity!
        const shuffledAdvice = [...COPING_ADVICES].sort(() => 0.5 - Math.random()).slice(0, 3);
        const W = window.innerWidth;
        const H = window.innerHeight;

        shuffledAdvice.forEach((advice, idx) => {
            const card = document.createElement('div');
            card.className = 'coping-card';
            card.innerHTML = `<div>${advice.title}</div><div class="sub-advice">${advice.desc}</div>`;
            document.body.appendChild(card);
            
            // Random position in screen
            const startX = W / 2 + (Math.random() - 0.5) * 250 - 140;
            const startY = H / 2 + (Math.random() - 0.5) * 150 - 50;

            card.style.left = '0px';
            card.style.top = '0px';
            card.style.width = '280px';
            card.style.pointerEvents = 'none';

            // Add to physics engine
            physicsBodies.push({
                element: card,
                x: startX,
                y: startY,
                width: 280,
                height: 100,
                vx: (Math.random() - 0.5) * 5,
                vy: -2 - Math.random() * 3,
                angle: (Math.random() - 0.5) * 0.4,
                va: (Math.random() - 0.5) * 0.04,
                opacity: 1,
                originalX: startX,
                originalY: startY,
                isSpawnedCoping: true
            });
        });

        // Activate BSOD overlay
        const query = foodInput.value.trim();
        bsodFoodName.textContent = query || "야식 주문";
        bsodOverlay.style.display = 'flex';

        bsodResetBtn.disabled = true;
        bsodResetBtn.style.opacity = '0.5';
        bsodResetBtn.textContent = '⏳ 의지력 재부팅 중...';

        let progress = 0;
        bsodProgressPercent.textContent = '0%';
        bsodProgressFill.style.width = '0%';

        if (window.bsodInterval) clearInterval(window.bsodInterval);
        window.bsodInterval = setInterval(() => {
            progress += 1;
            bsodProgressPercent.textContent = `${progress}%`;
            bsodProgressFill.style.width = `${progress}%`;

            if (progress >= 100) {
                clearInterval(window.bsodInterval);
                bsodResetBtn.disabled = false;
                bsodResetBtn.style.opacity = '1.0';
                bsodResetBtn.textContent = '🔄 의지력 복구하고 돌아가기 (다시 안먹을게요)';
            }
        }, 80);

        // Block inputs/buttons clicks
        foodInput.blur();

        // Start Physics animation tick loop
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(updatePhysicsLoop);

        // Slide down the Gravity Restore Control after 3.5s
        restoreBtn.classList.add('show');
        restoreBtn.setAttribute('aria-hidden', 'false');
        restoreBtn.textContent = '🔄 다시 돌아가기 (정신 차리기)';
    }

    function updatePhysicsLoop() {
        if (!isZeroGravity) return;

        const W = window.innerWidth;
        const H = window.innerHeight;
        const gravity = -0.04;
        const drag = 0.985;

        physicsBodies.forEach(body => {
            body.vy += gravity;

            body.vx *= drag;
            body.vy *= drag;
            body.va *= drag;

            const centerX = body.x + body.width / 2;
            const centerY = body.y + body.height / 2;
            const dx = centerX - mouseX;
            const dy = centerY - mouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const repelRadius = 240;

            if (dist < repelRadius) {
                const force = (repelRadius - dist) / repelRadius;
                body.vx += (dx / (dist || 1)) * force * 0.8;
                body.vy += (dy / (dist || 1)) * force * 0.8;
                body.va += (dx > 0 ? 1 : -1) * force * 0.008;
            }

            body.x += body.vx;
            body.y += body.vy;
            body.angle += body.va;

            if (body.x < 0) {
                body.x = 0;
                body.vx = -body.vx * 0.6;
                body.va += (Math.random() - 0.5) * 0.01;
            }
            else if (body.x + body.width > W) {
                body.x = W - body.width;
                body.vx = -body.vx * 0.6;
                body.va += (Math.random() - 0.5) * 0.01;
            }

            if (body.y < 0) {
                body.y = 0;
                body.vy = -body.vy * 0.6;
                body.va += (Math.random() - 0.5) * 0.01;
            }
            else if (body.y + body.height > H) {
                body.y = H - body.height;
                body.vy = -body.vy * 0.6;
                body.va += (Math.random() - 0.5) * 0.01;
            }

            body.opacity -= 0.0012;
            if (body.opacity < 0.1) body.opacity = 0.1;

            body.element.style.opacity = body.opacity;
            body.element.style.transform = `translate3d(${body.x}px, ${body.y}px, 0px) rotate(${body.angle * 180 / Math.PI}deg)`;
        });

        animationFrameId = requestAnimationFrame(updatePhysicsLoop);
    }

    // ----- [RESTORE GRAVITY ACTION] -----
    function restoreGravity() {
        if (isResetting || !isZeroGravity) return;
        isResetting = true;

        // 1. Stop sirens alarm audio
        stopAlarmSound();

        // 2. Hide BSOD screen
        bsodOverlay.style.display = 'none';
        if (window.bsodInterval) clearInterval(window.bsodInterval);

        // 3. Remove background flashing siren class
        document.body.classList.remove('siren-active');

        // Cancel physics frame ticks
        if (animationFrameId) cancelAnimationFrame(animationFrameId);

        // Hide restore button
        restoreBtn.classList.remove('show');
        restoreBtn.setAttribute('aria-hidden', 'true');

        // De-escalate space speeds
        targetSpeed = 0.8;
        document.body.classList.remove('space-hyperdrive');

        let transitionPromises = [];

        physicsBodies.forEach(body => {
            const el = body.element;
            
            if (body.isSpawnedCoping) {
                el.style.setProperty('transition', 'opacity 1s ease-out, transform 1s ease-out', 'important');
                el.style.opacity = '0';
                el.style.transform += ' scale(0.2)';
                
                const promise = new Promise((resolve) => {
                    setTimeout(() => {
                        el.remove();
                        resolve();
                    }, 1000);
                });
                transitionPromises.push(promise);
            } else {
                const initial = originalLayouts.get(el);
                
                if (initial) {
                    el.style.setProperty('transition', 'transform 1.2s cubic-bezier(0.19, 1, 0.22, 1), opacity 1.2s ease-out', 'important');
                    el.style.opacity = '1';
                    
                    el.style.transform = `translate3d(${body.originalX}px, ${body.originalY}px, 0px) rotate(0deg)`;

                    const promise = new Promise((resolve) => {
                        setTimeout(() => {
                            el.style.setProperty('transition', 'none', 'important');
                            el.offsetHeight; // force reflow
                            el.classList.remove('antigravity-active');
                            el.style.position = initial.position;
                            el.style.left = initial.left;
                            el.style.top = initial.top;
                            el.style.width = initial.width;
                            el.style.height = initial.height;
                            el.style.opacity = initial.opacity;
                            el.style.transform = initial.transform;
                            el.style.pointerEvents = initial.pointerEvents;
                            el.offsetHeight; // force reflow
                            el.style.transition = '';
                            resolve();
                        }, 1200);
                    });
                    
                    transitionPromises.push(promise);
                }
            }
        });

        Promise.all(transitionPromises).then(() => {
            isZeroGravity = false;
            isResetting = false;
            physicsBodies = [];
            
            const warningsContainer = document.getElementById('warnings-container');
            if (warningsContainer) warningsContainer.innerHTML = '';

            searchCard.classList.remove('tremble-active');
            foodInput.value = '';
            foodInput.focus();
        });
    }

    restoreBtn.addEventListener('click', () => {
        if (isZeroGravity) {
            restoreGravity();
        } else if (isEvading) {
            stopEvadeMode();
            foodInput.value = '';
            foodInput.focus();
        }
    });

    // Wire BSOD reset button click
    bsodResetBtn.addEventListener('click', () => {
        restoreGravity();
    });

    // Wire mouseleave event on document
    document.addEventListener('mouseleave', () => {
        if (isEvading) {
            // Virtual mouse offset to maintain repulsion force even when cursor exits the viewport
            const rect = searchCard.getBoundingClientRect();
            mouseX = rect.left + rect.width / 2 - 60;
            mouseY = rect.top + rect.height / 2 - 60;
        }
    });
});
