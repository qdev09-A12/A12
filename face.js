// ==========================================
// [File: face.js] - ĐIỀU KHIỂN AI CHIBI CUTE
// Chỉ có phần đầu, luôn cười, gõ phím bằng 2 tay tròn
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. STYLE CHO NHÂN VẬT CHIBI MỚI
  const style = document.createElement("style");
  style.innerHTML = `
        #hkit-wrapper {
            position: fixed; top: 10px; left: 10px;
            width: 130px; height: 140px; z-index: 10000;
            cursor: grab; transition: opacity 0.3s;
            transform-origin: top left; transform: scale(0.95);
            user-select: none; touch-action: none;
        }
        #hkit-wrapper.dragging { cursor: grabbing; transition: none; }
        #hkit-wrapper.fading { opacity: 0; pointer-events: none; }
        #hkit-wrapper.hidden-size { display: none !important; }

        /* Ô nói ngang rộng rãi */
        #hkit-speech-bubble {
            position: absolute; bottom: 100%; left: 50%;
            transform: translateX(-50%) translateY(10px);
            background: rgba(255,255,255,0.95); border: 2px solid #ff9a9e;
            border-radius: 18px; padding: 12px 18px;
            box-shadow: 0 5px 15px rgba(255,154,158,0.3);
            font-size: 14px; font-weight: 700; color: #333;
            width: max-content; max-width: 250px; text-align: left;
            opacity: 0; visibility: hidden;
            transition: opacity 0.3s, transform 0.3s;
            z-index: 10001;
        }
        #hkit-speech-bubble.visible { opacity: 1; visibility: visible; transform: translateX(-50%) translateY(-10px); }
        #hkit-speech-bubble::after {
            content: ""; position: absolute; top: 100%; left: 50%;
            transform: translateX(-50%); border-width: 10px; border-style: solid;
            border-color: #ff9a9e transparent transparent transparent;
        }

        /* 🟢 CẤU TRÚC ĐẦU CHI TIẾT */
        #hkit-character {
            position: absolute; bottom: 15px; left: 0; width: 100%; height: 100%;
            display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
            animation: hkit-breathe 3s infinite ease-in-out; /* Nhịp thở nhẹ */
        }
        @keyframes hkit-breathe {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-4px); }
        }

        /* Tóc phía sau nền */
        .hkit-hair-back {
            position: absolute; top: 15px; left: 50%; transform: translateX(-50%);
            width: 120px; height: 110px; background: #1a1b26;
            border-radius: 50%; z-index: 1;
        }

        /* Búi tóc 2 bên (Củ tỏi) */
        .hkit-bun {
            position: absolute; top: 0px; width: 45px; height: 45px;
            background: #1a1b26; border-radius: 50%; z-index: 0;
            display: flex; justify-content: center; align-items: center;
        }
        .hkit-bun.left { left: 5px; }
        .hkit-bun.right { right: 5px; }
        .hkit-bun-inner {
            width: 25px; height: 25px; background: #ff4757; border-radius: 50%;
        }

        /* Khuôn mặt */
        .hkit-face {
            position: relative; width: 105px; height: 85px;
            background: #ffe3d4; border-radius: 45% 45% 45% 45% / 40% 40% 50% 50%;
            z-index: 10; box-shadow: inset -4px -6px 10px rgba(220, 160, 140, 0.4);
            overflow: hidden;
        }

        /* Tóc mái (Bangs) */
        .hkit-bangs {
            position: absolute; top: -5px; left: -5px; width: 120px; height: 45px;
            z-index: 15;
        }
        .hkit-bang-main {
            position: absolute; top: -10px; left: 0; width: 80px; height: 40px;
            background: #1a1b26; border-radius: 0 0 40px 10px;
            transform: rotate(-15deg);
        }
        .hkit-bang-side {
            position: absolute; top: -5px; right: 0; width: 50px; height: 35px;
            background: #1a1b26; border-radius: 0 0 10px 30px;
            transform: rotate(15deg);
        }

        /* Mắt to tròn + Nháy mắt */
        .hkit-eyes { position: absolute; top: 38px; left: 0; width: 100%; height: 26px; z-index: 12; display: flex; justify-content: center; gap: 20px;}
        .hkit-eye {
            width: 20px; height: 24px; background: #1a1b26; border-radius: 50%;
            position: relative; animation: hkit-blink 4s infinite;
        }
        @keyframes hkit-blink {
            0%, 95%, 100% { transform: scaleY(1); }
            97.5% { transform: scaleY(0.1); }
        }
        .hkit-sparkle { position: absolute; top: 3px; left: 5px; width: 7px; height: 9px; background: #fff; border-radius: 50%; }
        .hkit-sparkle-small { position: absolute; bottom: 4px; right: 4px; width: 3px; height: 3px; background: #fff; border-radius: 50%; }

        /* Mũi */
        .hkit-nose {
            position: absolute; top: 58px; left: 50%; transform: translateX(-50%);
            width: 6px; height: 4px; background: #ffaa90; border-radius: 50%; z-index: 12;
        }

        /* Miệng luôn mỉm cười */
        .hkit-mouth {
            position: absolute; top: 65px; left: 50%; transform: translateX(-50%);
            width: 18px; height: 12px; background: #ff4757;
            border-radius: 2px 2px 20px 20px; z-index: 12;
        }
        /* Lưỡi */
        .hkit-mouth::after {
            content: ""; position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
            width: 10px; height: 6px; background: #ff7f8b; border-radius: 5px 5px 10px 10px;
        }

        /* Má hồng */
        .hkit-blush {
            position: absolute; top: 54px; width: 18px; height: 8px;
            background: rgba(255, 100, 110, 0.5); border-radius: 50%; z-index: 11; filter: blur(1px);
        }
        .hkit-blush.left { left: 8px; }
        .hkit-blush.right { right: 8px; }

        /* Cổ / Cổ áo */
        .hkit-neck-area {
            position: relative; width: 60px; height: 20px; background: #55efc4; /* Màu áo xanh ngọc */
            border-radius: 5px 5px 20px 20px; z-index: 5; margin-top: -5px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        }

        /* 🟢 ĐÔI TAY GÕ PHÍM (Mặc định ẩn) */
        .hkit-typing-hands {
            position: absolute; bottom: 0px; left: 50%; transform: translateX(-50%);
            width: 80px; height: 25px; display: flex; justify-content: space-between;
            opacity: 0; visibility: hidden; z-index: 20; transition: opacity 0.2s;
        }
        .hkit-hand {
            width: 22px; height: 22px; background: #ffe3d4; border-radius: 50%;
            box-shadow: 0 4px 6px rgba(0,0,0,0.15); border: 1px solid #f0bda6;
        }

        /* Hiệu ứng khi được gọi lệnh gõ phím */
        #hkit-character.is-typing .hkit-typing-hands { opacity: 1; visibility: visible; }
        #hkit-character.is-typing .hkit-hand.left { animation: typeBounce 0.25s infinite alternate; }
        #hkit-character.is-typing .hkit-hand.right { animation: typeBounce 0.25s infinite alternate 0.12s; }
        @keyframes typeBounce {
            from { transform: translateY(5px); }
            to { transform: translateY(-8px); }
        }

        /* Ban đêm hắt sáng */
        body.dark-theme #hkit-wrapper { filter: drop-shadow(0 0 15px rgba(255, 107, 129, 0.4)); }
    `;
  document.head.appendChild(style);

  // 2. CHÈN HTML NHÂN VẬT VÀO BODY
  const wrapper = document.createElement("div");
  wrapper.id = "hkit-wrapper";
  wrapper.innerHTML = `
        <div id="hkit-speech-bubble"></div>
        <div id="hkit-character">
            <div class="hkit-bun left"><div class="hkit-bun-inner"></div></div>
            <div class="hkit-bun right"><div class="hkit-bun-inner"></div></div>
            
            <div class="hkit-hair-back"></div>
            
            <div class="hkit-face">
                <div class="hkit-bangs">
                    <div class="hkit-bang-main"></div>
                    <div class="hkit-bang-side"></div>
                </div>
                <div class="hkit-eyes">
                    <div class="hkit-eye left"><div class="hkit-sparkle"></div><div class="hkit-sparkle-small"></div></div>
                    <div class="hkit-eye right"><div class="hkit-sparkle"></div><div class="hkit-sparkle-small"></div></div>
                </div>
                <div class="hkit-nose"></div>
                <div class="hkit-mouth"></div>
                <div class="hkit-blush left"></div>
                <div class="hkit-blush right"></div>
            </div>
            
            <div class="hkit-neck-area"></div>
            
            <div class="hkit-typing-hands">
                <div class="hkit-hand left"></div>
                <div class="hkit-hand right"></div>
            </div>
        </div>
    `;
  document.body.appendChild(wrapper);

  const character = document.getElementById("hkit-character");
  const speechBubble = document.getElementById("hkit-speech-bubble");
  const chatbox = document.getElementById("chatbox");

  let bubbleTimer;
  let isAITyping = false;

  // --- 1. LỜI THOẠI CỔ VŨ NGẪU NHIÊN ---
  const cheerWords = [
    "Tớ tin cậu chắc chắn sẽ làm được mà! 🌟",
    "Kết quả xứng đáng đang đợi cậu ở phía trước! 🎯",
    "Hít một hơi thật sâu rồi chiến đấu tiếp nào! 🌬️",
    "Cậu giỏi hơn cậu nghĩ rất nhiều đấy! 💖",
    "Đừng bỏ cuộc nha, thành công sắp đến rồi! 🌈",
    "Uống ngụm nước rồi học tiếp cho tỉnh táo nhé! 💧",
    "Mỗi trang sách là một bước gần hơn tới ước mơ! 📖",
    "Cậu cứ việc học, thế giới cứ để tớ lo! 🌍",
    "Học hành vất vả, kết quả ngọt ngào! 🍬",
    "Ngày mai cậu sẽ cảm ơn sự nỗ lực của hôm nay! 🌻",
    "Đừng áp lực quá, cứ tiến bước theo nhịp độ của mình thôi! 🌿",
    "Tớ gửi cậu một ngàn nụ lượng tích cực này! ⚡",
    "Khó khăn nào rồi cũng sẽ qua thôi, dũng cảm lên! 🌤️",
    "Buồn ngủ chưa? Vươn vai một cái cho đỡ mỏi nhé! 💆",
    "Tự hào về cậu lắm, người bạn chăm chỉ của tớ! 🏆",
    "Học giỏi để sau này thực hiện được mọi ước mơ nha! 🚀",
    "Cố gắng thêm một chút nữa thôi là tuyệt vời rồi! ⏳",
    "Gục ngã ở đâu, mình đứng lên ở đó! 💪",
    "Tớ luôn tin tưởng vào khả năng của cậu! 🔮",
    "Gửi cậu một cái ôm ấm áp để tiếp thêm sức mạnh! 🤗",
    "Có công mài sắt, có ngày nên kim! 🪡",
    "Luyện mãi thành tài, miệt mài tất giỏi! 📚",
    "Non cao cũng có đường trèo, đường dẫu hiểm nghèo cũng có lối đi! ⛰️",
    "Kiến tha lâu cũng đầy tổ, cứ tích luỹ từng ngày nhé! 🐜",
    "Học thầy không tày học bạn, có gì khó cứ nhắn tớ! 👫",
    "Đi một ngày đàng, học một sàng khôn! 🚶",
    "Ngọc kia chẳng giũa chẳng mài, cũng thành vô dụng cũng hoài ngọc đi! 💎",
    "Trăm hay không bằng tay quen, cứ làm nhiều sẽ giỏi! 🛠️",
    "Muốn biết phải hỏi, muốn giỏi phải học! 🧠",
    "Học, học nữa, học mãi cậu nhé! 🎓",
    "Người có chí thì nên, nhà có nền thì vững! 🏗️",
    "Có chí làm quan, có gan làm giàu! 💰",
    "Lửa thử vàng, gian nan thử sức! 🔥",
    "Chớ thấy sóng cả mà ngã tay chèo nha! 🚣",
    "Thua keo này ta bày keo khác, không sao cả! 🔄",
    "Nước chảy đá mòn, kiên trì ắt sẽ thành công! 🌊",
    "Có vất vả mới thanh nhàn, gắng lên cậu nhé! ☂️",
    "Đường dài mới biết ngựa hay, cứ vững bước mà tiến! 🐎",
    "Thất bại là mẹ thành công, sai thì mình sửa! 🛠️",
    "Rễ của học tập thì đắng, nhưng quả của nó thì rất ngọt! 🍎",
  ];

  function triggerRandomChat() {
    if (!isAITyping) {
      const msg = cheerWords[Math.floor(Math.random() * cheerWords.length)];
      qbotSay(msg, 4000);
    }
    // Gọi lại sau 15-25 giây
    setTimeout(triggerRandomChat, 10000 + Math.random() * 10000);
  }
  setTimeout(triggerRandomChat, 10000); // Khởi động sau 10s

  function qbotSay(message, duration = 10000) {
    if (!message) return;
    speechBubble.innerText = message;
    speechBubble.classList.add("visible");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(
      () => speechBubble.classList.remove("visible"),
      duration,
    );
  }

  // --- 2. VẬT LÝ TRÔI NỔI & KÉO THẢ ---
  let idleTimeout, animationId;
  let isRoaming = false,
    isDragging = false;
  let posX = 0,
    posY = 0,
    velX = 1.2,
    velY = 1.2;
  const aiSizeW = 130 * 0.95;
  const aiSizeH = 140 * 0.95;

  setTimeout(() => {
    if (chatbox && wrapper) {
      const cRect = chatbox.getBoundingClientRect();
      posX = cRect.left + cRect.width / 2 - aiSizeW / 2;
      posY = cRect.top + cRect.height / 2 - aiSizeH / 2;
      updatePosition();
      qbotSay("Chào cậu! Chúc cậu một ngày tốt lành! 👋", 10000);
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
    return !(
      r2.left >= r1.right ||
      r2.right <= r1.left ||
      r2.top >= r1.bottom ||
      r2.bottom <= r1.top
    );
  }

  function checkAndRoam() {
    const aRect = {
      left: posX,
      top: posY,
      right: posX + aiSizeW,
      bottom: posY + aiSizeH,
    };
    const cRect = chatbox.getBoundingClientRect();

    if (isIntersecting(aRect, cRect)) {
      wrapper.classList.add("fading");
      setTimeout(() => {
        respawnOutside(cRect);
        wrapper.classList.remove("fading");
        startRoaming();
      }, 300);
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
    if (wrapper.classList.contains("hidden-size")) return;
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

    if (posX <= 0) {
      posX = 0;
      velX *= -1;
    }
    if (posX + aiSizeW >= w) {
      posX = w - aiSizeW;
      velX *= -1;
    }
    if (posY <= 0) {
      posY = 0;
      velY *= -1;
    }
    if (posY + aiSizeH >= h) {
      posY = h - aiSizeH;
      velY *= -1;
    }

    let aRect = {
      left: posX,
      top: posY,
      right: posX + aiSizeW,
      bottom: posY + aiSizeH,
    };
    if (isIntersecting(aRect, cRect)) {
      let overlapLeft = aRect.right - cRect.left;
      let overlapRight = cRect.right - aRect.left;
      let overlapTop = aRect.bottom - cRect.top;
      let overlapBottom = cRect.bottom - aRect.top;

      let min = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
      if (min === overlapLeft) {
        posX -= overlapLeft;
        velX *= -1;
      } else if (min === overlapRight) {
        posX += overlapRight;
        velX *= -1;
      } else if (min === overlapTop) {
        posY -= overlapTop;
        velY *= -1;
      } else if (min === overlapBottom) {
        posY += overlapBottom;
        velY *= -1;
      }
    }

    updatePosition();
    animationId = requestAnimationFrame(roam);
  }

  // --- 3. KÉO THẢ ---
  let offsetX = 0,
    offsetY = 0;
  function startDrag(e) {
    if (e.target.closest("#hkit-speech-bubble")) return;
    isDragging = true;
    wrapper.classList.add("dragging");
    wrapper.classList.remove("fading");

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
      wrapper.classList.remove("dragging");
      resetIdle();
    }
  }

  wrapper.addEventListener("mousedown", startDrag);
  document.addEventListener("mousemove", doDrag);
  document.addEventListener("mouseup", stopDrag);
  wrapper.addEventListener("touchstart", startDrag, { passive: false });
  document.addEventListener("touchmove", doDrag, { passive: false });
  document.addEventListener("touchend", stopDrag);

  // ==========================================
  // 🟢 GIAO TIẾP VỚI SCRIPT.JS (BẬT HIỆU ỨNG TAY GÕ PHÍM)
  // ==========================================

  // Khi AI BẮT ĐẦU xử lý/tóm tắt
  window.startFaceTyping = window.startFaceSummarizing = function () {
    isAITyping = true;
    speechBubble.classList.remove("visible");
    character.classList.add("is-typing"); // Bật 2 bàn tay tròn
  };

  // Khi AI ĐÃ XỬ LÝ XONG
  window.stopFaceTyping = function () {
    isAITyping = false;
    character.classList.remove("is-typing"); // Giấu tay đi
  };
});
