window.isWaitingForSchedule = false;

function startPlanner() {
  window.isWaitingForSchedule = true;
  const msg = "Hãy lên lịch trình cho ngày hôm nay nhé . Cậu cứ liệt kê ra các việc muốn làm, nếu không ghi thời gian tớ sẽ tự sắp xếp và phân bổ giúp cậu luôn!";
  const elements = addMessage('bot', msg, true);
  typeWriter(msg, elements, 5);
  history.push({ role: 'assistant', content: msg });
  localStorage.setItem("chatHistory", JSON.stringify(history));
}

async function handleScheduleInput(text) {
  window.isWaitingForSchedule = false; // Tắt trạng thái chờ
  
  // Hiển thị tin nhắn người dùng
  addMessage('user', text);
  history.push({ role: 'user', content: text });
  
  const statusEl = document.getElementById('status');
  statusEl.textContent = 'Đang xếp lịch...';

  // Ép AI trả về chuẩn định dạng JSON mảng 5 phần tử
  const prompt = `Bạn là chuyên gia quản lý thời gian. Người dùng gửi dự định: "${text}".
  Hãy tạo ra đúng 5 phiên bản lịch trình khác nhau cho ngày hôm nay (Ví dụ: Năng suất, Cân bằng, Thư giãn...).
  Nếu người dùng không nhập thời gian cụ thể, hãy tự ước lượng và phân bổ thời gian (định dạng HH:MM) cho hợp lý từ sáng đến tối.
  TRẢ VỀ CHỈ MỘT CHUỖI JSON, KHÔNG CÓ MARKDOWN HAY TEXT NÀO KHÁC. Cấu trúc:
  [
    {"title": "Bản 1: Năng suất", "tasks": [{"time": "08:00", "activity": "Ăn sáng"}, {"time": "08:30", "activity": "Học bài"}]},
    ... (đủ 5 bản)
  ]`;

  try {
    const model = document.getElementById('modelSelect').value;
    const res = await puter.ai.chat(prompt, { model });
    let reply = res.text || res.message?.content || res.toString();

    // Lọc bỏ markdown nếu có
    reply = reply.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const schedules = JSON.parse(reply);
    renderScheduleSlider(schedules);
    statusEl.textContent = 'Đã xếp lịch xong';
  } catch (err) {
    console.error(err);
    const msg = "Tớ gặp chút trục trặc khi xếp lịch rồi. Cậu thử gửi lại với câu từ đơn giản hơn nhé!";
    const elements = addMessage('bot', msg, true);
    typeWriter(msg, elements, 5);
  }
}

function renderScheduleSlider(schedules) {
  window.generatedSchedules = schedules;

  const container = document.createElement('div');
  container.className = 'msg-container bot-container';

  const msgDiv = document.createElement('div');
  msgDiv.className = 'msg bot';
  msgDiv.innerHTML = '<div style="margin-bottom:10px; font-weight:bold;">Tớ đã tạo 5 bản lịch trình cho cậu, Hãy vuốt ngang để xem và chọn 1 bản ưng ý nhất nhé:</div>';

  const slider = document.createElement('div');
  slider.className = 'schedule-slider';

  schedules.forEach((sch, index) => {
    const card = document.createElement('div');
    card.className = 'schedule-card';

    let html = `<div class="schedule-title">${sch.title}</div><div class="schedule-items">`;
    sch.tasks.forEach(t => {
      html += `<div class="s-item"><span class="s-time">${t.time}</span> ${t.activity}</div>`;
    });
    html += `</div><button class="btn-select-schedule" onclick="selectSchedule(${index}, this)">Chọn bản này</button>`;

    card.innerHTML = html;
    slider.appendChild(card);
  });

  msgDiv.appendChild(slider);
  container.appendChild(msgDiv);
  document.getElementById('messages').appendChild(container);
  document.getElementById('messages').scrollTop = document.getElementById('messages').scrollHeight;
}

function selectSchedule(index, btnEl) {
  const selected = window.generatedSchedules[index];
  
  // Lưu vào localStorage
  localStorage.setItem('myDailyPlan', JSON.stringify(selected.tasks));

  // Đổi màu các nút để user biết bản nào đang được chọn
  const allBtns = btnEl.closest('.schedule-slider').querySelectorAll('.btn-select-schedule');
  allBtns.forEach(b => {
    b.style.background = '#ccc';
    b.innerText = 'Đã bỏ qua';
    b.style.boxShadow = 'none';
  });
  
  btnEl.style.background = '#28a745';
  btnEl.style.boxShadow = '0 0 10px rgba(40, 167, 69, 0.6)';
  btnEl.innerText = 'Đã chọn ✔️';

  const msg = `Tuyệt vời! Tớ đã lưu lịch trình "${selected.title}" vào bộ nhớ rồi. Cứ yên tâm học tập, đến giờ tớ sẽ "reng reng" báo cho cậu nhé!`;
  const elements = addMessage('bot', msg, true);
  typeWriter(msg, elements, 5);
}

// ==========================================
// HỆ THỐNG BÁO THỨC TỰ ĐỘNG
// ==========================================
setInterval(() => {
  let savedPlan = JSON.parse(localStorage.getItem('myDailyPlan'));
  if(!savedPlan) return;

  let now = new Date();
  let currentHM = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');

  // Tránh việc báo thức lặp đi lặp lại trong cùng 1 phút
  let lastAlerted = localStorage.getItem('lastAlertedTime');
  if (lastAlerted === currentHM) return;

  for(let i = 0; i < savedPlan.length; i++) {
     if(savedPlan[i].time === currentHM) {
        
        // 1. Kêu tiếng chuông Reng Reng
        let audio = document.getElementById('ringSound');
        if(audio) audio.play().catch(e => console.log("Lỗi âm thanh:", e));

        // 2. Tìm hoạt động kế tiếp
        let nextTask = savedPlan[i+1] ? `Tiếp theo vào lúc ${savedPlan[i+1].time} sẽ là: ${savedPlan[i+1].activity}` : "Đây là hoạt động cuối cùng trong ngày rồi, cố lên cậu!";
        
        // 3. Gửi tin nhắn
        let alertMsg = `🔔 Reng reng! Bạn ơi, đến giờ "${savedPlan[i].activity}" rồi nè!\n👉 ${nextTask}`;
        
        // Dùng lại hàm gửi tin nhắn hệ thống từ file schedule.js
        if (typeof sendAutoBotMessage === "function") {
            sendAutoBotMessage(alertMsg);
        }

        localStorage.setItem('lastAlertedTime', currentHM);
        break;
     }
  }
}, 20000); // Cứ 20 giây kiểm tra đồng hồ 1 lần