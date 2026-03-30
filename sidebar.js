// ==========================================
// File: sidebar.js - Quản lý Sidebar & Modal
// ==========================================

// --- HỆ THỐNG THÔNG BÁO CUSTOM (THAY THẾ ALERT MẶC ĐỊNH) ---
function createCustomDialog() {
    if (document.getElementById('custom-dialog-overlay')) return;
    const overlay = document.createElement('div');
    overlay.className = 'custom-dialog-overlay';
    overlay.id = 'custom-dialog-overlay';
    overlay.innerHTML = `
        <div class="custom-dialog-box">
            <div class="custom-dialog-text" id="custom-dialog-text">Nội dung</div>
            <div class="custom-dialog-buttons">
                <button class="custom-dialog-btn btn-dialog-cancel" id="custom-dialog-btn-cancel">Hủy</button>
                <button class="custom-dialog-btn btn-dialog-confirm" id="custom-dialog-btn-confirm">Đồng ý</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

function showCustomAlert(message, onConfirmCallback) {
    createCustomDialog();
    const overlay = document.getElementById('custom-dialog-overlay');
    document.getElementById('custom-dialog-text').innerHTML = message;
    
    const btnCancel = document.getElementById('custom-dialog-btn-cancel');
    const btnConfirm = document.getElementById('custom-dialog-btn-confirm');
    
    btnCancel.style.display = 'none'; 
    btnConfirm.innerText = 'OK';
    
    btnConfirm.onclick = () => {
        overlay.classList.remove('show');
        if (onConfirmCallback) onConfirmCallback();
    };
    overlay.classList.add('show');
}

function showCustomConfirm(message, onConfirm, onCancel) {
    createCustomDialog();
    const overlay = document.getElementById('custom-dialog-overlay');
    document.getElementById('custom-dialog-text').innerHTML = message;
    
    const btnCancel = document.getElementById('custom-dialog-btn-cancel');
    const btnConfirm = document.getElementById('custom-dialog-btn-confirm');
    
    btnCancel.style.display = 'block'; 
    btnCancel.innerText = 'Hủy';
    btnConfirm.innerText = 'Chắc chắn';
    
    btnConfirm.onclick = () => {
        overlay.classList.remove('show');
        if (onConfirm) onConfirm();
    };
    btnCancel.onclick = () => {
        overlay.classList.remove('show');
        if (onCancel) onCancel();
    };
    overlay.classList.add('show');
}
// -----------------------------------------------------------

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');
    sidebar.classList.toggle('open');
    toggleBtn.classList.toggle('rotated');
}

// LƯU CUỘC TRÒ CHUYỆN HIỆN TẠI VÀO BỘ NHỚ TỔNG
function saveCurrentChat() {
    let currentHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
    if (currentHistory.length === 0) return; 

    let allChats = JSON.parse(localStorage.getItem("allChats")) || [];
    let currentChatId = localStorage.getItem("currentChatId");

    if (!currentChatId) {
        currentChatId = Date.now().toString(); 
        localStorage.setItem("currentChatId", currentChatId);
    }

    let chatIndex = allChats.findIndex(c => c.id === currentChatId);
    let snippet = currentHistory[0].content.substring(0, 35) + "...";

    let chatData = {
        id: currentChatId,
        date: new Date().toLocaleString('vi-VN'),
        snippet: snippet,
        data: currentHistory
    };

    if (chatIndex > -1) {
        allChats[chatIndex] = chatData; 
    } else {
        allChats.unshift(chatData); 
    }
    localStorage.setItem("allChats", JSON.stringify(allChats));
}

// 1. CHỨC NĂNG: TRÒ CHUYỆN MỚI
function startNewChat() {
    saveCurrentChat(); 
    // Dùng custom confirm thay cho confirm mặc định
    showCustomConfirm("Bắt đầu cuộc trò chuyện mới nhé?<br><br><span style='font-size: 13px; font-weight: normal;'>Tớ đã cẩn thận lưu lại lịch sử chat hiện tại cho cậu rồi!</span>", 
        () => {
            // Nếu ấn Đồng ý
            localStorage.removeItem("chatHistory");
            localStorage.removeItem("currentChatId");
            window.location.reload(); 
        }, 
        () => {
            // Nếu ấn Hủy
            toggleSidebar();
        }
    );
}

// 2. CHỨC NĂNG: LỊCH SỬ TRÒ CHUYỆN
function showChatHistory() {
    saveCurrentChat();
    toggleSidebar();

    let allChats = JSON.parse(localStorage.getItem("allChats")) || [];

    const modal = document.createElement('div');
    modal.className = 'custom-modal overlay';
    modal.id = 'historyModal';

    let html = `
        <div class="modal-content">
            <span class="close-btn" onclick="closeModal('historyModal')">&times;</span>
            <h3 style="color: #764ba2; margin-top:0;"><i class="fa-solid fa-clock-rotate-left"></i> Lịch sử trò chuyện</h3>
            <div class="history-list" style="margin-top: 15px;">
    `;

    if (allChats.length === 0) {
        html += `<p style="text-align:center; color:#888;">Cậu chưa có cuộc trò chuyện nào để hiển thị cả.</p>`;
    } else {
        allChats.forEach(chat => {
            html += `
                <div class="history-item" title="Tạo lúc: ${chat.date}" onclick="loadChat('${chat.id}')">
                    <div class="chat-snippet">${chat.snippet}</div>
                    <div class="chat-date">${chat.date}</div>
                </div>
            `;
        });
    }

    html += `</div></div>`;
    modal.innerHTML = html;
    document.body.appendChild(modal);
}

function loadChat(id) {
    let allChats = JSON.parse(localStorage.getItem("allChats")) || [];
    let chat = allChats.find(c => c.id === id);
    if (chat) {
        saveCurrentChat(); 
        localStorage.setItem("chatHistory", JSON.stringify(chat.data));
        localStorage.setItem("currentChatId", chat.id);
        window.location.reload(); 
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.remove();
}

// 3. CHỨC NĂNG: LỊCH TRÌNH HÔM NAY
function showTodaySchedule() {
    toggleSidebar();

    const modal = document.createElement('div');
    modal.className = 'custom-modal overlay';
    modal.id = 'scheduleModal';

    renderScheduleView(modal);
    document.body.appendChild(modal);
}

function renderScheduleView(modal) {
    let savedPlan = JSON.parse(localStorage.getItem('myDailyPlan')) || [];

    let html = `
        <div class="modal-content">
            <span class="close-btn" onclick="closeModal('scheduleModal')">&times;</span>
            <h3 style="color: #ff9800; margin-top:0;"><i class="fa-solid fa-calendar-day"></i> Lịch trình hôm nay</h3>
            
            <div class="schedule-actions" style="margin-bottom: 20px; display: flex; gap: 10px; justify-content: center;">
                <button onclick="editScheduleMode()" style="background: #00c6ff; padding: 8px 12px; font-size: 13px;">✏️ Sửa lịch trình</button>
                <button onclick="createNewSchedule()" style="background: #ff9800; padding: 8px 12px; font-size: 13px;">➕ Tạo lịch trình mới</button>
            </div>
            
            <div id="schedule-list" class="schedule-list">
    `;

    if (savedPlan.length === 0) {
        html += `<p style="text-align:center; color:#888;">Cậu chưa tạo lịch trình nào cho hôm nay cả. Hãy bấm "Tạo lịch trình mới" nhé!</p>`;
    } else {
        savedPlan.forEach(task => {
            html += `
                <div class="schedule-item">
                    <span class="s-time">${task.time}</span>
                    <span class="s-activity">${task.activity}</span>
                </div>
            `;
        });
    }

    html += `</div></div>`;
    modal.innerHTML = html;
}

function editScheduleMode() {
    let savedPlan = JSON.parse(localStorage.getItem('myDailyPlan')) || [];
    if (savedPlan.length === 0) {
        savedPlan = [{ time: "08:00", activity: "Hoạt động mới" }]; 
    }
    renderScheduleEdit(savedPlan);
}

function createNewSchedule() {
    let emptyPlan = [
        { time: "07:00", activity: "Thức dậy & Vệ sinh cá nhân" },
        { time: "08:00", activity: "Bắt đầu học bài" }
    ];
    renderScheduleEdit(emptyPlan);
}

function renderScheduleEdit(planArray) {
    const listDiv = document.getElementById('schedule-list');
    let html = `<div id="edit-rows">`;

    planArray.forEach((task) => {
        html += `
            <div class="edit-row" style="display:flex; gap:10px; margin-bottom:10px;">
                <input type="time" class="edit-time" value="${task.time}" style="padding: 8px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Nunito';">
                <input type="text" class="edit-activity" value="${task.activity}" style="flex:1; padding: 8px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Nunito';">
                <button onclick="this.parentElement.remove()" style="background:#ff4d4d; padding: 8px 12px; box-shadow: none;"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
    });

    html += `</div>
        <button onclick="addScheduleRow()" style="background: #28a745; width: 100%; margin-bottom: 10px; padding: 10px; box-shadow:none;">➕ Thêm mốc thời gian</button>
        <button onclick="saveScheduleEdit()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); width: 100%; padding: 10px;">💾 Lưu lịch trình</button>
    `;

    document.querySelector('.schedule-actions').style.display = 'none';
    listDiv.innerHTML = html;
}

function addScheduleRow() {
    const editRows = document.getElementById('edit-rows');
    const row = document.createElement('div');
    row.className = 'edit-row';
    row.style.cssText = "display:flex; gap:10px; margin-bottom:10px;";
    row.innerHTML = `
        <input type="time" class="edit-time" value="12:00" style="padding: 8px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Nunito';">
        <input type="text" class="edit-activity" placeholder="Nhập hoạt động mới..." style="flex:1; padding: 8px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Nunito';">
        <button onclick="this.parentElement.remove()" style="background:#ff4d4d; padding: 8px 12px; box-shadow: none;"><i class="fa-solid fa-trash"></i></button>
    `;
    editRows.appendChild(row);
}

function saveScheduleEdit() {
    const rows = document.querySelectorAll('.edit-row');
    let newPlan = [];
    rows.forEach(row => {
        const time = row.querySelector('.edit-time').value;
        const activity = row.querySelector('.edit-activity').value;
        if (time && activity.trim() !== "") {
            newPlan.push({ time, activity });
        }
    });

    newPlan.sort((a, b) => a.time.localeCompare(b.time));
    localStorage.setItem('myDailyPlan', JSON.stringify(newPlan));

    // Dùng custom alert thay cho alert mặc định
    showCustomAlert("✅ Đã lưu lịch trình thành công nha!", () => {
        const modal = document.getElementById('scheduleModal');
        renderScheduleView(modal);
    });
}
// ==========================================
// TỰ ĐỘNG QUẢN LÝ TRẠNG THÁI SIDEBAR KHI MỞ WEB
// ==========================================
window.addEventListener('load', () => {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');
    const chatbox = document.getElementById('chatbox');

    if (sidebar && toggleBtn && chatbox) {
        // Khung chat đang được căn giữa màn hình, ta tính khoảng trống bên trái của nó
        const spaceLeft = (window.innerWidth - chatbox.offsetWidth) / 2;

        // Chiều rộng của Sidebar là 280px (theo style.css). 
        // Cộng thêm 10px khoảng cách cho thoáng. Nếu dư dả chỗ trống thì mở ra.
        if (spaceLeft > 290) {
            sidebar.classList.add('open');
            toggleBtn.classList.add('rotated');
        }
        // Nếu spaceLeft <= 290 (tức là màn hình chật, sidebar sẽ đè lên chatbox)
        // Thì hệ thống không làm gì cả, giữ nguyên trạng thái ĐÓNG mặc định.
    }
});