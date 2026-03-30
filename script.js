// ==========================================
// KẾT NỐI FIREBASE CHO WEB
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyC-q3UH23F9cLcuGmA0Z1PZbLG-yLq00kQ",
    authDomain: "aifriend-d18c1.firebaseapp.com",
    databaseURL: "https://aifriend-d18c1-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "aifriend-d18c1",
    storageBucket: "aifriend-d18c1.firebasestorage.app",
    messagingSenderId: "123003285989",
    appId: "1:123003285989:web:727babb8d0c209e54bff0c",
    measurementId: "G-SYFTEPHK5J"
};

// Khởi tạo Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
window.db = db;
// HÀM GỬI LỆNH XUỐNG PYTHON VÀ CHỜ KẾT QUẢ
window.sendCommandToPython = function(commandName, dataText) {
    const taskId = Date.now().toString(); // Tạo ID ngẫu nhiên theo thời gian
    
    // Đẩy lệnh lên Firebase
    db.ref('tasks/' + taskId).set({
        command: commandName,
        text: dataText,
        status: 'pending' // Đang chờ Python xử lý
    });

    showNotify("Đang gửi lệnh cho Bot Python...", 3000);

    // Lắng nghe kết quả từ Python
    db.ref('tasks/' + taskId).on('value', (snapshot) => {
        const task = snapshot.val();
        
        // Nếu Python đã đổi status thành 'completed'
        if (task && task.status === 'completed') {
            console.log("Python trả lời:", task.result);
            
            // Tắt lắng nghe để nhẹ máy
            db.ref('tasks/' + taskId).off(); 
            
            // XỬ LÝ GIAO DIỆN TRÊN WEB TỪ KẾT QUẢ PYTHON
            if (task.result === "ĐÚNG") {
                // Ví dụ: Bắt AI cười và hiện thông báo
                if(typeof window.startFaceTyping === 'function') window.startFaceTyping();
                setTimeout(() => { if(typeof window.stopFaceTyping === 'function') window.stopFaceTyping(); }, 2000);
                
                alert("🎉 Tuyệt vời! Python báo là dữ liệu ĐÚNG!");
            } else {
                alert("⚠️ Python báo: Dữ liệu bị KHÁC rồi nha!");
            }
        }
    });
};




// ==========================================
// [File: script.js] - XỬ LÝ LOGIC CHAT
// Đã thêm nút 🔊 Đọc âm thanh cho từng tin nhắn
// ==========================================

const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('input');
const modelSelect = document.getElementById('modelSelect');
const enableTTS = document.getElementById('enableTTS');
const statusEl = document.getElementById('status');

let history = JSON.parse(localStorage.getItem("chatHistory")) || [];

// 🔹 Danh sách từ cấm
const badWords = ["súc vật","rác","mẹ mày","đụ","vl","cặc","cak","cạc","lồn","buồi","địt","đụ má","đéo","vcl","con chó","chịch","phang","xoạc","xxx","cút","óc chó","bú cặc","hentai","sex","porn"];

const warningReplies = [
  "⚠️ Mình là bạn tốt, hãy dùng từ ngữ lịch sự nha cậu ơi.",
  "🚫 Ngôn từ này không phù hợp cho việc học tập và tâm sự đâu nè.",
  "❌ Hãy giữ môi trường trò chuyện văn minh nhé cậu!"
];

function getRandomWarning() {
  return warningReplies[Math.floor(Math.random() * warningReplies.length)];
}

function showNotify(msg, timeout = 2000) {
  const box = document.getElementById("notify");
  box.innerText = msg;
  box.style.display = "block";
  setTimeout(() => { box.style.display = "none"; }, timeout);
}      

function renderHistory() {
  messagesEl.innerHTML = "";
  history.forEach(msg => addMessage(msg.role, msg.content));
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// 🟢 HÀM TẠO GIAO DIỆN TIN NHẮN (Đã thêm nút Phát Âm Thanh) 🟢
function addMessage(role, text, typing = false) {
  const container = document.createElement('div');
  container.className = 'msg-container ' + (role === 'user' ? 'user-container' : 'bot-container');

  const msgDiv = document.createElement('div');
  msgDiv.className = 'msg ' + (role === 'user' ? 'user' : 'bot');

  const contentDiv = document.createElement('div');
  contentDiv.className = 'msg-content clamped'; 
  
  if (!typing) {
    contentDiv.textContent = text;
  }

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'toggle-btn';
  toggleBtn.innerText = 'Xem thêm';
  toggleBtn.onclick = () => {
    if (contentDiv.classList.contains('clamped')) {
      contentDiv.classList.remove('clamped');
      toggleBtn.innerText = 'Thu gọn';
    } else {
      contentDiv.classList.add('clamped');
      toggleBtn.innerText = 'Xem thêm';
    }
  };

  // Nhóm các nút thao tác (Copy & Đọc Audio)
  const actionGroup = document.createElement('div');
  actionGroup.style.display = 'flex';
  actionGroup.style.flexDirection = 'column';
  actionGroup.style.gap = '8px';
  actionGroup.style.marginLeft = '8px';

  // Nút Copy
  const copyBtn = document.createElement('button');
  copyBtn.className = 'copy-btn';
  copyBtn.innerHTML = '📋';
  copyBtn.title = 'Sao chép';
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(text).then(() => showNotify('Đã sao chép!'));
  };
  actionGroup.appendChild(copyBtn);

  // Nút Đọc âm thanh (Chỉ dành cho bot)
  if (role === 'bot') {
    const speakBtn = document.createElement('button');
    speakBtn.className = 'copy-btn'; // Dùng chung style css với nút copy cho đẹp
    speakBtn.innerHTML = '🔊';
    speakBtn.title = 'Đọc câu trả lời';
    
    speakBtn.onclick = async () => {
      // Đổi icon sang đồng hồ cát báo hiệu đang tải giọng nói
      speakBtn.innerHTML = '⏳';
      try {
        const vol = parseFloat(localStorage.getItem('aiVoiceVolume')) || 1.0;
        // Gọi AI đọc chuẩn Tiếng Việt Neural
        const audioData = await puter.ai.txt2speech(text, { language: 'vi-VN', engine: 'neural' });
        
        let audioObj;
        if (audioData && typeof audioData.play === 'function') {
            audioObj = audioData;
        } else if (audioData?.url) {
            audioObj = new Audio(audioData.url);
        }
        
        if (audioObj) {
            audioObj.volume = vol; // Nhận diện âm lượng từ Settings
            audioObj.play();
            speakBtn.innerHTML = '🎶'; // Đổi icon khi đang phát nhạc
            
            // Trả lại icon loa khi đọc xong
            audioObj.onended = () => { speakBtn.innerHTML = '🔊'; };
        } else {
            speakBtn.innerHTML = '🔊';
            showNotify("Lỗi phát âm!");
        }
      } catch (e) {
        console.error("Lỗi đọc:", e);
        speakBtn.innerHTML = '🔊';
        showNotify("Lỗi máy chủ giọng nói!");
      }
    };
    actionGroup.appendChild(speakBtn);
  }

  msgDiv.appendChild(contentDiv);
  msgDiv.appendChild(toggleBtn);
  
  container.appendChild(msgDiv);
  container.appendChild(actionGroup);

  messagesEl.appendChild(container);

  if (!typing) {
    setTimeout(() => {
      if (contentDiv.scrollHeight > contentDiv.clientHeight) {
        toggleBtn.style.display = 'inline-block';
      }
    }, 10);
  }

  messagesEl.scrollTop = messagesEl.scrollHeight;
  return { contentDiv, toggleBtn };
}

// HIỆU ỨNG GÕ CHỮ TỐC ĐỘ CAO
function typeWriter(text, elements, speed = 5) { 
  let i = 0;
  const { contentDiv, toggleBtn } = elements;
  const chunkSize = 2; // Gõ 2 ký tự cùng lúc

  function typing() {
    if (i < text.length) {
      contentDiv.textContent += text.substring(i, i + chunkSize);
      i += chunkSize;
      
      if (contentDiv.scrollHeight > contentDiv.clientHeight && toggleBtn.style.display !== 'inline-block') {
        toggleBtn.style.display = 'inline-block';
      }
      
      messagesEl.scrollTop = messagesEl.scrollHeight;
      setTimeout(typing, speed);
    }
  }
  typing();
}

// HÀM XỬ LÝ GỬI TIN NHẮN CHÍNH
async function sendMessage() {
  if (window.isWaitingForSchedule) {
    const text = inputEl.value.trim();
    if (text) {
      inputEl.value = '';
      if (typeof handleScheduleInput === 'function') {
        handleScheduleInput(text);
      }
    }
    return;
  }

  if (window.isWaitingForSummary) {
    const text = inputEl.value.trim();
    if (text) {
      inputEl.value = '';
      if (typeof handleSummaryInput === 'function') {
        // Gọi hiệu ứng tóm tắt gõ phím
        if (typeof window.startFaceSummarizing === 'function') window.startFaceSummarizing();
        handleSummaryInput(text);
      }
    }
    return; 
  }

  const text = inputEl.value.trim();
  if (!text) return;

  // 🟢 HỆ THỐNG QUÉT TỪ KHÓA TÂM LÝ TIÊU CỰC
  let isCrisis = false;
  if (typeof checkAndAlertNegativeEmotion === "function") {
      isCrisis = checkAndAlertNegativeEmotion(text);
  }

  addMessage('user', text);
  history.push({ role: 'user', content: text });
  localStorage.setItem("chatHistory", JSON.stringify(history));

  inputEl.value = '';
  statusEl.textContent = 'Đang xử lý...';

  const lowerText = text.toLowerCase();

  // Kiểm tra từ ngữ cấm
  if (badWords.some(w => lowerText.includes(w))) {
    const warning = getRandomWarning();
    const elements = addMessage('bot', warning, true);
    typeWriter(warning, elements, 5); 
    history.push({ role: 'assistant', content: warning });
    localStorage.setItem("chatHistory", JSON.stringify(history));
    statusEl.textContent = 'Đã phản hồi';
    return;
  }

  const creatorQuestions = ["ai tạo ra bạn","ai là người tạo ra bạn","ai làm ra bạn","người tạo ra bạn","ai code bạn","ai viết ra bạn", "ai tạo ra cậu"];
  if (creatorQuestions.some(q => lowerText.includes(q))) {
    const reply = "Tớ là một trợ lý AI được lập trình để giúp cậu học tập tốt hơn và luôn sẵn sàng lắng nghe cậu tâm sự đó!";
    const elements = addMessage('bot', reply, true);
    typeWriter(reply, elements, 5);
    history.push({ role: 'assistant', content: reply });
    localStorage.setItem("chatHistory", JSON.stringify(history));
    statusEl.textContent = 'Đã phản hồi';
    return;
  }

  // 🟢 [QUAN TRỌNG] BẬT BÀN TAY GÕ PHÍM 🟢
  if (typeof window.startFaceTyping === "function") window.startFaceTyping();

  try {
    const model = modelSelect ? modelSelect.value : 'gpt-5-nano';
    
    // ĐỊNH HƯỚNG NHÂN CÁCH TỚ - CẬU
    let systemPrompt = "Bạn là một người bạn thân thiết, luôn quan tâm, động viên và giúp đỡ người dùng học tập. BẮT BUỘC PHẢI XƯNG HÔ LÀ 'tớ' VÀ GỌI NGƯỜI DÙNG LÀ 'cậu' TRONG MỌI CÂU TRẢ LỜI. Tuyệt đối không xưng 'tôi', 'mình' hay 'bạn'. Hãy trả lời bằng tiếng Việt thật chân thành, ấm áp, nhí nhảnh một chút và luôn động viên người dùng. Câu hỏi của cậu ấy: ";
    
    if (isCrisis) {
        systemPrompt = "Người dùng đang rơi vào trạng thái tâm lý bế tắc, trầm cảm hoặc có ý định tiêu cực (tự tử, từ bỏ). VỚI TƯ CÁCH LÀ MỘT NGƯỜI BẠN THÂN (xưng 'tớ' - gọi 'cậu'), tuyệt đối không được từ chối trả lời. Hãy an ủi, vỗ về một cách tự nhiên, chân thành và ấm áp nhất. Hãy lắng nghe họ, nói rằng họ rất quan trọng, khuyên nhủ họ nhẹ nhàng. ĐỪNG trả lời cứng nhắc như một cỗ máy, hãy đa dạng ngôn từ. Câu nói của họ: ";
    }

    const res = await puter.ai.chat(systemPrompt + text, { model });
    let reply = res.text || res.message?.content || res.toString();

    // 🟢 TẮT BÀN TAY GÕ PHÍM 🟢
    if (typeof window.stopFaceTyping === "function") window.stopFaceTyping();

    const elements = addMessage('bot', reply, true);
    typeWriter(reply, elements, 5); 
    
    history.push({ role: 'assistant', content: reply });
    localStorage.setItem("chatHistory", JSON.stringify(history));
    statusEl.textContent = 'Đã xong';

    // 🟢 Chức năng tự động đọc (Đã khắc phục lỗi bằng cách thử bắt play) 🟢
    const responseMode = localStorage.getItem('aiResponseType') || 'text';
    if (responseMode === 'voice') {
      try {
        const vol = parseFloat(localStorage.getItem('aiVoiceVolume')) || 1.0;
        const audioData = await puter.ai.txt2speech(reply, { language: 'vi-VN', engine: 'neural' });
        let audioObj;
        if (audioData && typeof audioData.play === 'function') {
            audioObj = audioData;
        } else if (audioData?.url) {
            audioObj = new Audio(audioData.url);
        }
        if (audioObj) {
            audioObj.volume = vol;
            audioObj.play().catch(e => {
                console.log("Trình duyệt chặn autoplay. Cậu có thể dùng nút 🔊 để nghe lại.");
            });
        }
      } catch (e) { console.warn('Lỗi đọc tự động', e); }
    }

  } catch (err) {
    console.error(err);
    if (typeof window.stopFaceTyping === "function") window.stopFaceTyping();

    let errorMsg = '⚠️ Lỗi API: Tớ không kết nối được với máy chủ lúc này. Cậu thử lại sau nha!';
    
    if (isCrisis) {
        const fallbackMessages = [
            "Tớ đang ở ngay đây này! Dù có chuyện gì xảy ra, tớ vẫn luôn muốn lắng nghe cậu. Cậu không hề cô đơn đâu nhé! ❤️",
            "Này, chậm lại một nhịp nhé. Cậu đã vất vả nhiều rồi. Cứ khóc nếu muốn, tớ sẽ ngồi đây bên cậu. 🌻",
            "Tớ cảm nhận được cậu đang rất mệt mỏi. Đừng ôm mọi thứ một mình nhé, cậu rất quan trọng đối với thế giới này! ✨",
            "Nắm lấy tay tớ này! Chuyện buồn nào rồi cũng sẽ qua thôi, tớ tin là cậu đủ mạnh mẽ mà. Trải lòng với tớ thêm đi! 🫂"
        ];
        errorMsg = fallbackMessages[Math.floor(Math.random() * fallbackMessages.length)];
    }

    const elements = addMessage('bot', errorMsg, true);
    typeWriter(errorMsg, elements, 5);
    statusEl.textContent = 'Lỗi';
  }
}

inputEl.addEventListener("keypress", function(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    sendMessage();
  }
});

window.onload = function() {
  renderHistory();
  // Xóa các mảng khối limit nếu có sót trên web
  const limitArea = document.getElementById('limitArea');
  if (limitArea) limitArea.innerHTML = "";
};