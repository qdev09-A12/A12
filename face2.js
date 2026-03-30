// ==========================================
// [File: face2.js] - ĐIỀU KHIỂN AI MÈO CAM CUTE
// Tai tam giác dính liền đầu, mắt liếc, cười tươi, 3 râu, biết kêu meo
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    // 1. CSS VẼ MÈO CAM CỰC KỲ CHI TIẾT
    const style = document.createElement('style');
    style.innerHTML = `
        #cat-wrapper {
            position: fixed; top: 10px; left: 10px;
            width: 140px; height: 140px; z-index: 10000;
            cursor: grab; transition: opacity 0.3s;
            transform-origin: top left; transform: scale(0.95);
            user-select: none; touch-action: none;
        }
        #cat-wrapper.dragging { cursor: grabbing; transition: none; }
        #cat-wrapper.fading { opacity: 0; pointer-events: none; }
        #cat-wrapper.hidden-size { display: none !important; }

        /* Ô nói ngang rộng rãi */
        #cat-speech-bubble {
            position: absolute; bottom: 100%; left: 50%;
            transform: translateX(-50%) translateY(10px);
            background: rgba(255,255,255,0.95); border: 2px solid #ff9800;
            border-radius: 18px; padding: 12px 18px;
            box-shadow: 0 5px 15px rgba(255,152,0,0.3);
            font-size: 14px; font-weight: 700; color: #d35400;
            width: max-content; max-width: 250px; text-align: left;
            opacity: 0; visibility: hidden;
            transition: opacity 0.3s, transform 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            z-index: 10001;
        }
        #cat-speech-bubble.visible { opacity: 1; visibility: visible; transform: translateX(-50%) translateY(-10px); }
        #cat-speech-bubble::after {
            content: ""; position: absolute; top: 100%; left: 50%;
            transform: translateX(-50%); border-width: 10px; border-style: solid;
            border-color: #ff9800 transparent transparent transparent;
        }

        /* 🟢 CẤU TRÚC ĐẦU MÈO CAM */
        #cat-character {
            position: absolute; bottom: 5px; left: 0; width: 100%; height: 100%;
            animation: cat-breathe 3s infinite ease-in-out;
        }
        @keyframes cat-breathe {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-4px); }
        }

        /* Khối đầu bao trùm (Màu cam) */
        .cat-head {
            position: absolute; top: 20px; left: 50%; transform: translateX(-50%);
            width: 110px; height: 90px;
            background: #ff9800; /* Màu cam chói */
            border-radius: 50% 50% 45% 45%;
            z-index: 10;
            box-shadow: inset -5px -10px 15px rgba(200, 80, 0, 0.3), 0 5px 10px rgba(0,0,0,0.1);
        }

        /* Tai hình tam giác dính liền đầu (Khắc phục lỗi viền tròn) */
        .cat-ear {
            position: absolute; top: 3px; 
            width: 45px; height: 45px;
            background: #ff9800;
            z-index: 5; /* Nằm dưới lớp head một chút để nối mượt */
            border-top-left-radius: 30px; 
            border-top-right-radius: 5px;
            border-bottom-left-radius: 10px;
        }
        /* Cắt nghiêng vuốt mượt vào đầu */
        .cat-ear.left { left: 10px; transform: rotate(-25deg) skewX(10deg); }
        .cat-ear.right { right: 10px; transform: rotate(25deg) skewX(-10deg) scaleX(-1); }
        
        /* Bên trong tai màu hồng */
        .cat-ear-inner {
            position: absolute; bottom: 5px; left: 8px;
            width: 25px; height: 25px;
            background: #ffcdd2;
            border-radius: 20px 5px 10px 5px;
        }

        /* Mắt to tròn long lanh */
        .cat-eyes {
            position: absolute; top: 35px; width: 100%;
            display: flex; justify-content: center; gap: 25px; z-index: 15;
        }
        .cat-eye-bg {
            width: 28px; height: 32px; background: #fff;
            border-radius: 50%; position: relative; overflow: hidden;
            box-shadow: inset 0 2px 5px rgba(0,0,0,0.1);
            animation: cat-blink 4s infinite;
        }
        @keyframes cat-blink {
            0%, 95%, 100% { transform: scaleY(1); }
            97.5% { transform: scaleY(0.1); } /* Chớp mắt */
        }
        
        /* Con ngươi (Cho phép di chuyển liếc mắt) */
        .cat-pupil {
            position: absolute; top: 2px; left: 4px;
            width: 20px; height: 26px; background: #1a1a1a;
            border-radius: 50%; 
            transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1); /* Chuyển động liếc mượt */
        }
        /* Đốm sáng long lanh */
        .cat-sparkle-1 { position: absolute; top: 4px; left: 4px; width: 8px; height: 10px; background: #fff; border-radius: 50%; }
        .cat-sparkle-2 { position: absolute; bottom: 4px; right: 4px; width: 4px; height: 4px; background: #fff; border-radius: 50%; }

        /* Mũi cute */
        .cat-nose {
            position: absolute; top: 56px; left: 50%; transform: translateX(-50%);
            width: 10px; height: 6px; background: #ff7043; border-radius: 50%; z-index: 15;
        }

        /* Miệng cười thật tươi (Há miệng, lộ lưỡi) */
        .cat-mouth {
            position: absolute; top: 65px; left: 50%; transform: translateX(-50%);
            width: 22px; height: 12px;
            background: #880e4f; /* Đỏ đô bên trong */
            border-radius: 2px 2px 20px 20px;
            overflow: hidden; z-index: 15;
            transition: all 0.3s ease;
        }
        /* Lưỡi hồng */
        .cat-mouth::after {
            content: ''; position: absolute; bottom: -2px; left: 50%; transform: translateX(-50%);
            width: 14px; height: 8px; background: #ff5252; border-radius: 50%;
        }

        /* Má hồng */
        .cat-blush {
            position: absolute; top: 54px; width: 16px; height: 8px;
            background: rgba(255, 82, 82, 0.6); border-radius: 50%; z-index: 14; filter: blur(1px);
        }
        .cat-blush.left { left: 12px; }
        .cat-blush.right { right: 12px; }

        /* Râu mèo (Đúng 3 sợi mỗi bên) */
        .cat-whiskers {
            position: absolute; top: 52px; width: 130px; left: -10px;
            display: flex; justify-content: space-between; z-index: 14; pointer-events: none;
        }
        .whisker-group { position: relative; width: 35px; height: 20px; }
        .whisker { position: absolute; width: 100%; height: 2px; background: #fff; opacity: 0.9; border-radius: 2px; }
        
        .whisker-group.left .whisker:nth-child(1) { top: 0; transform: rotate(15deg); }
        .whisker-group.left .whisker:nth-child(2) { top: 8px; transform: rotate(0deg); }
        .whisker-group.left .whisker:nth-child(3) { top: 16px; transform: rotate(-15deg); }
        
        .whisker-group.right .whisker:nth-child(1) { top: 0; transform: rotate(-15deg); }
        .whisker-group.right .whisker:nth-child(2) { top: 8px; transform: rotate(0deg); }
        .whisker-group.right .whisker:nth-child(3) { top: 16px; transform: rotate(15deg); }

        /* Khăn quyết tâm (Khi gõ phím) */
        .cat-headband {
            position: absolute; top: 15px; left: 50%; transform: translateX(-50%) translateY(-20px);
            width: 115px; height: 18px; background: #ff1744;
            border-radius: 10px; z-index: 16;
            box-shadow: 0 4px 6px rgba(255, 23, 68, 0.4);
            opacity: 0; transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
        #cat-character.is-typing .cat-headband { opacity: 1; transform: translateX(-50%) translateY(0); }

        /* 🟢 BÀN TAY MĂNG CỤT GÕ PHÍM (Ẩn mặc định) */
        .cat-hands {
            position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
            width: 80px; height: 25px; display: flex; justify-content: space-between;
            opacity: 0; visibility: hidden; z-index: 20; transition: opacity 0.2s;
        }
        .cat-hand {
            width: 24px; height: 24px; background: #fff;
            border-radius: 50%; border: 2px solid #ff9800;
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }

        #cat-character.is-typing .cat-hands { opacity: 1; visibility: visible; }
        #cat-character.is-typing .cat-hand.left { animation: typeBounce 0.2s infinite alternate; }
        #cat-character.is-typing .cat-hand.right { animation: typeBounce 0.2s infinite alternate 0.1s; }
        @keyframes typeBounce {
            from { transform: translateY(5px); }
            to { transform: translateY(-8px); }
        }

        /* 🟢 CÁC CLASS LIẾC MẮT & CƯỜI TO */
        #cat-character.glance-left .cat-pupil { transform: translateX(-4px); }
        #cat-character.glance-right .cat-pupil { transform: translateX(4px); }
        #cat-character.look-up .cat-pupil { transform: translateY(-3px); }
        
        /* Cười toè mỏ hơn */
        #cat-character.laugh .cat-mouth { width: 28px; height: 16px; bottom: 15px; }

        /* Xoay vòng */
        #cat-character.do-spin { transform: rotate(360deg); transition: transform 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55); }
    `;
    document.head.appendChild(style);

    // 2. CHÈN HTML VÀ AUDIO
    const wrapper = document.createElement('div');
    wrapper.id = 'cat-wrapper';
    wrapper.innerHTML = `
        <div id="cat-speech-bubble"></div>
        <div id="cat-character">
            <div class="cat-ear left"><div class="cat-ear-inner"></div></div>
            <div class="cat-ear right"><div class="cat-ear-inner"></div></div>
            
            <div class="cat-head">
                <div class="cat-headband"></div>
                <div class="cat-eyes">
                    <div class="cat-eye-bg"><div class="cat-pupil"><div class="cat-sparkle-1"></div><div class="cat-sparkle-2"></div></div></div>
                    <div class="cat-eye-bg"><div class="cat-pupil"><div class="cat-sparkle-1"></div><div class="cat-sparkle-2"></div></div></div>
                </div>
                <div class="cat-nose"></div>
                <div class="cat-whiskers">
                    <div class="whisker-group left"><div class="whisker"></div><div class="whisker"></div><div class="whisker"></div></div>
                    <div class="whisker-group right"><div class="whisker"></div><div class="whisker"></div><div class="whisker"></div></div>
                </div>
                <div class="cat-blush left"></div>
                <div class="cat-blush right"></div>
                <div class="cat-mouth"></div>
            </div>
            
            <div class="cat-hands">
                <div class="cat-hand left"></div>
                <div class="cat-hand right"></div>
            </div>
        </div>
        <audio id="meow-sound" src="" preload="auto"></audio>
    `;
    document.body.appendChild(wrapper);

    const character = document.getElementById("cat-character");
    const speechBubble = document.getElementById("cat-speech-bubble");
    const chatbox = document.getElementById("chatbox");
    const meowSound = document.getElementById("meow-sound");

    let bubbleTimer, moodTimeout;
    let isAITyping = false;

    // Lời thoại roaming
    const cheerWords = [
        "Cậu đang làm rất tốt đó! Cố lên nha! 🐾",
        "Có tớ ở đây rồi, bài khó cứ ném cho tớ! 😸",
        "Meo meo! Uống ngụm nước cho đỡ mệt nha! 💧",
        "Cậu chăm chỉ quá! Thương thương ❤️",
        "Tớ loanh quanh canh chừng cho cậu học đây! 🛡️"
    ];

    // --- 1. BIỂU CẢM LIẾC MẮT, CƯỜI, KÊU MEO MEO ---
    const LOOK_STATES = ['', 'glance-left', 'glance-right', 'look-up'];

    function startExpressionsLoop() {
        clearTimeout(moodTimeout);
        if (isAITyping) return;

        // Reset mắt và mỏ
        LOOK_STATES.forEach(state => { if(state) character.classList.remove(state); });
        character.classList.remove('laugh');

        // Chọn hướng liếc mắt ngẫu nhiên
        const nextLook = LOOK_STATES[Math.floor(Math.random() * LOOK_STATES.length)];
        if (nextLook) character.classList.add(nextLook);

        // Đôi lúc sẽ cười to hơn
        if (Math.random() > 0.7) character.classList.add('laugh');

        // KÊU MEO MEO: Cứ khoảng 20% cơ hội sẽ phát ra tiếng meo meo & hiện lời thoại
        if (Math.random() > 0.8) {
            if (meowSound) meowSound.play().catch(e => console.log("Không tự play audio được do trình duyệt chặn"));
            const msg = cheerWords[Math.floor(Math.random() * cheerWords.length)];
            qbotSay(msg, 5000);
        }

        const waitTime = 3000 + Math.random() * 4000; 
        moodTimeout = setTimeout(startExpressionsLoop, waitTime);
    }
    startExpressionsLoop();

    // Xoay vòng
    function triggerRandomSpin() {
        if (isAITyping) return;
        character.classList.add('do-spin');
        qbotSay("Meowww! Xoay một vòng cho giãn gân cốt! 🌀", 3000);
        setTimeout(() => character.classList.remove('do-spin'), 1000);
    }
    setInterval(triggerRandomSpin, 20000 + Math.random() * 10000);

    // Bong bóng thoại
    function qbotSay(message, duration = 6000) {
        if (!message) return;
        speechBubble.innerText = message;
        speechBubble.classList.add("visible");
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => speechBubble.classList.remove("visible"), duration);
    }

    // --- 2. VẬT LÝ TRÔI NỔI (Nảy tường) ---
    let idleTimeout, animationId;
    let isRoaming = false, isDragging = false;
    let posX = 0, posY = 0, velX = 1.2, velY = 1.2;
    const aiSizeW = 140 * 0.95;
    const aiSizeH = 140 * 0.95;

    setTimeout(() => {
        if(chatbox && wrapper) {
            const cRect = chatbox.getBoundingClientRect();
            posX = cRect.left + (cRect.width / 2) - (aiSizeW / 2);
            posY = cRect.top + (cRect.height / 2) - (aiSizeH / 2);
            updatePosition();
            qbotSay("Meo meo! Mèo cam của cậu đến rồi đây! 🐱", 5000);
            resetIdle();
        }
    }, 200);

    function updatePosition() {
        wrapper.style.left = posX + "px";
        wrapper.style.top = posY + "px";
    }

    function resetIdle() {
        clearTimeout(idleTimeout);
        cancelAnimationFrame(animationId);
        isRoaming = false;
        idleTimeout = setTimeout(checkAndRoam, 10000); 
    }

    function isIntersecting(r1, r2) {
        return !(r2.left >= r1.right || r2.right <= r1.left || r2.top >= r1.bottom || r2.bottom <= r1.top);
    }

    function checkAndRoam() {
        const aRect = { left: posX, top: posY, right: posX + aiSizeW, bottom: posY + aiSizeH };
        const cRect = chatbox.getBoundingClientRect();

        if (isIntersecting(aRect, cRect)) {
            wrapper.classList.add("fading");
            setTimeout(() => {
                respawnOutside(cRect);
                wrapper.classList.remove("fading");
                startRoaming();
            }, 600);
        } else {
            startRoaming(); 
        }
    }

    function respawnOutside(cRect) {
        const spaceLeft = cRect.left;
        const spaceRight = window.innerWidth - cRect.right;
        const h = window.innerHeight;

        if (spaceLeft > aiSizeW + 20) {
            posX = Math.random() * (spaceLeft - aiSizeW);
            posY = Math.random() * (h - aiSizeH);
        } else if (spaceRight > aiSizeW + 20) {
            posX = cRect.right + Math.random() * (spaceRight - aiSizeW);
            posY = Math.random() * (h - aiSizeH);
        } else {
            wrapper.classList.add("hidden-size");
            return; 
        }
        updatePosition();
    }

    function startRoaming() {
        if(wrapper.classList.contains("hidden-size")) return;
        isRoaming = true;
        roam();
    }

    function roam() {
        if (!isRoaming) return;
        posX += velX;
        posY += velY;

        const w = window.innerWidth;
        const h = window.innerHeight;
        const cRect = chatbox.getBoundingClientRect();

        if (posX <= 0) { posX = 0; velX *= -1; }
        if (posX + aiSizeW >= w) { posX = w - aiSizeW; velX *= -1; }
        if (posY <= 0) { posY = 0; velY *= -1; }
        if (posY + aiSizeH >= h) { posY = h - aiSizeH; velY *= -1; }

        let aRect = { left: posX, top: posY, right: posX + aiSizeW, bottom: posY + aiSizeH };
        if (isIntersecting(aRect, cRect)) {
            let overlapLeft = aRect.right - cRect.left;
            let overlapRight = cRect.right - aRect.left;
            let overlapTop = aRect.bottom - cRect.top;
            let overlapBottom = cRect.bottom - aRect.top;
            
            let min = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
            if (min === overlapLeft) { posX -= overlapLeft; velX *= -1; }
            else if (min === overlapRight) { posX += overlapRight; velX *= -1; }
            else if (min === overlapTop) { posY -= overlapTop; velY *= -1; }
            else if (min === overlapBottom) { posY += overlapBottom; velY *= -1; }
        }

        updatePosition();
        animationId = requestAnimationFrame(roam);
    }

    // --- KÉO THẢ ---
    let offsetX = 0, offsetY = 0;
    function startDrag(e) {
        if (e.target.closest('#cat-speech-bubble')) return; 
        isDragging = true;
        wrapper.classList.add('dragging');
        wrapper.classList.remove('fading');
        
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const rect = wrapper.getBoundingClientRect();
        
        offsetX = clientX - rect.left;
        offsetY = clientY - rect.top;
        resetIdle();
    }

    function doDrag(e) {
        if (!isDragging) return;
        if (e.touches) e.preventDefault(); 
        
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        posX = clientX - offsetX;
        posY = clientY - offsetY;
        posX = Math.max(0, Math.min(window.innerWidth - aiSizeW, posX));
        posY = Math.max(0, Math.min(window.innerHeight - aiSizeH, posY));
        
        updatePosition();
        resetIdle(); 
    }

    function stopDrag() {
        if (isDragging) {
            isDragging = false;
            wrapper.classList.remove('dragging');
            resetIdle();
        }
    }

    wrapper.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', doDrag);
    document.addEventListener('mouseup', stopDrag);
    wrapper.addEventListener('touchstart', startDrag, {passive: false});
    document.addEventListener('touchmove', doDrag, {passive: false});
    document.addEventListener('touchend', stopDrag);

    // ==========================================
    // 🟢 GIAO TIẾP: GÕ PHÍM / TÓM TẮT
    // ==========================================
    window.startFaceTyping = function() {
        isAITyping = true;
        clearTimeout(moodTimeout);
        speechBubble.classList.remove("visible"); 
        
        // Buộc khăn đỏ + Bật 2 tay gõ cạch cạch
        character.classList.add('is-typing'); 
    };

    window.stopFaceTyping = function() {
        isAITyping = false;
        character.classList.remove('is-typing'); 
        setTimeout(startExpressionsLoop, 2000);
    };

    window.startFaceSummarizing = function() {
        window.startFaceTyping();
        qbotSay("Mèo cam tóm tắt cho cậu nè! Đợi xíu nha... 📝", 4000);
    }
});