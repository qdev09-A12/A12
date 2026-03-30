// File: schedule.js
// Xử lý gửi tin nhắn tự động theo khung giờ

function sendAutoBotMessage(text) {
  // Tận dụng hàm addMessage và typeWriter từ script.js
  const elements = addMessage('bot', text, true);
  typeWriter(text, elements, 5);
  
  history.push({ role: 'assistant', content: text });
  localStorage.setItem("chatHistory", JSON.stringify(history));

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Tớ nè cậu ơi! 💌", { body: text, icon: "logo_nho.png" });
  } else {
    showNotify("💌 Có tin nhắn từ tớ nè!", 4000);
  }
}

function checkAndSendSchedule() {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const dateStr = now.toDateString(); 

  let flags = JSON.parse(localStorage.getItem('botScheduleFlags')) || {};

  // Reset cờ mỗi ngày mới và random giờ sáng (4h-5h, random phút)
  if (flags.date !== dateStr) {
    flags = {
      date: dateStr,
      morningSent: false,
      noonSent: false,
      wakeSent: false,
      eveningSent: false,
      nightSent: false,
      morningHour: Math.floor(Math.random() * 2) + 4, // 4 hoặc 5
      morningMinute: Math.floor(Math.random() * 60)   // 0 đến 59
    };
  }

  // 1. CHÀO SÁNG (Dùng mảng morning trong file messages.js)
  if (!flags.morningSent && hour < 12 && 
     (hour > flags.morningHour || (hour === flags.morningHour && minute >= flags.morningMinute))) {
    const dayIndex = (now.getDate() - 1) % BOT_MESSAGES.morning.length;
    sendAutoBotMessage(BOT_MESSAGES.morning[dayIndex]);
    flags.morningSent = true;
  }
  
  // 2. NGHỈ TRƯA (12h)
  else if (!flags.noonSent && hour === 12) {
    sendAutoBotMessage(BOT_MESSAGES.noon);
    flags.noonSent = true;
  }
  
  // 3. ĐÁNH THỨC CHIỀU (13h - 19h)
  else if (!flags.wakeSent && hour >= 13 && hour < 19) {
    sendAutoBotMessage(BOT_MESSAGES.wake);
    flags.wakeSent = true;
  }
  
  // 4. HỌC TỐI (19h - 22h)
  else if (!flags.eveningSent && hour >= 19 && hour < 22) {
    sendAutoBotMessage(BOT_MESSAGES.evening);
    flags.eveningSent = true;
  }
  
  // 5. NGỦ TỐI (Sau 22h)
  else if (!flags.nightSent && hour >= 22) {
    sendAutoBotMessage(BOT_MESSAGES.night);
    flags.nightSent = true;
  }

  localStorage.setItem('botScheduleFlags', JSON.stringify(flags));
}

// Bắt đầu chạy bộ đếm
setInterval(checkAndSendSchedule, 10000);
setTimeout(checkAndSendSchedule, 2000);