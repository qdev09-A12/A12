// ==========================================
// File: goals.js - Hệ thống Quản lý Mục Tiêu
// ==========================================

// Kiểm tra và cập nhật trạng thái mục tiêu (Quá hạn -> Thất bại)
function checkAndUpdateGoalStatuses() {
    let goals = JSON.parse(localStorage.getItem('myGoals')) || [];
    let changed = false;
    let today = new Date();
    today.setHours(0, 0, 0, 0); // Đưa về 0h để chỉ so sánh ngày, không so sánh giờ

    goals.forEach(goal => {
        if (goal.status === 'pending') {
            let targetDate = new Date(goal.targetDate);
            targetDate.setHours(0, 0, 0, 0);
            
            // Nếu ngày hiện tại lớn hơn ngày dự kiến -> Quá hạn chưa hoàn thành
            if (today > targetDate) {
                goal.status = 'failed';
                changed = true;
            }
        }
    });

    if (changed) {
        localStorage.setItem('myGoals', JSON.stringify(goals));
    }
}

// Mở giao diện Mục Tiêu
function openGoals() {
    toggleSidebar(); // Đóng sidebar bên trái
    checkAndUpdateGoalStatuses(); // Kiểm tra hạn chót ngay khi vừa mở
    renderGoalsModal();
}

function renderGoalsModal() {
    let modal = document.getElementById('goalsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'custom-modal overlay';
        modal.id = 'goalsModal';
        document.body.appendChild(modal);
    }

    let goals = JSON.parse(localStorage.getItem('myGoals')) || [];

    let html = `
        <div class="modal-content" style="max-width: 500px; padding: 25px;">
            <span class="close-btn" onclick="closeModal('goalsModal')">&times;</span>
            <h3 style="color: #e91e63; margin-top:0; text-align: center;"><i class="fa-solid fa-bullseye"></i> Mục Tiêu Của Cậu</h3>
            <div class="goals-grid" style="margin-top: 20px;">
    `;

    goals.forEach(goal => {
        let statusClass = goal.status === 'pending' ? '' : 'locked';
        let stampHtml = '';
        
        // Đóng dấu dựa trên trạng thái
        if (goal.status === 'achieved') {
            stampHtml = `<div class="goal-stamp achieved">ĐÃ ĐẠT MỤC TIÊU</div>`;
        } else if (goal.status === 'failed') {
            stampHtml = `<div class="goal-stamp failed">CHƯA HOÀN THÀNH</div>`;
        }

        // Đổi định dạng ngày YYYY-MM-DD sang DD/MM/YYYY cho đẹp
        let parts = goal.targetDate.split('-');
        let displayDate = `${parts[2]}/${parts[1]}/${parts[0]}`;

        html += `
            <div class="goal-card ${statusClass}">
                ${stampHtml}
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 1px dashed #ccc; padding-bottom: 8px; margin-bottom: 10px;">
                    <h4 style="margin:0; color:#333; font-size: 16px;">Mục tiêu ${goal.id}: ${goal.title}</h4>
                    <span style="font-size:12px; color:#ff5722; font-weight:bold;"><i class="fa-regular fa-calendar-xmark"></i> Hạn: ${displayDate}</span>
                </div>
                <p style="font-size:14px; color:#555; white-space: pre-wrap; margin-bottom: 15px; line-height: 1.5;">${goal.content}</p>
        `;

        if (goal.status === 'pending') {
            html += `<button onclick="completeGoal(${goal.id})" style="background: #28a745; width: 100%; padding: 10px; font-size: 14px; border-radius: 10px;"><i class="fa-solid fa-check"></i> Hoàn thành mục tiêu</button>`;
        }

        html += `</div>`;
    });

    // Thêm thẻ Trống có nút (+) ở cuối cùng
    html += `
        <div class="goal-card add-new" onclick="showAddGoalForm()">
            <div style="text-align: center; color: #aaa;">
                <i class="fa-solid fa-plus" style="font-size: 35px; margin-bottom: 10px;"></i>
                <div style="font-weight: bold; font-size: 15px;">Tạo mục tiêu mới</div>
            </div>
        </div>
    `;

    html += `</div></div>`;
    modal.innerHTML = html;
}

// Bật form nhập dữ liệu
function showAddGoalForm() {
    let modal = document.getElementById('goalsModal');
    let html = `
        <div class="modal-content" style="max-width: 500px; padding: 25px;">
            <span class="close-btn" onclick="renderGoalsModal()">&times;</span>
            <h3 style="color: #e91e63; margin-top:0; text-align: center;">Tạo Mục Tiêu Mới 🎯</h3>
            
            <div style="display:flex; flex-direction:column; gap: 15px; margin-top: 20px;">
                <div>
                    <label style="font-weight:bold; font-size:13px; color:#555;">Tên mục tiêu:</label>
                    <input type="text" id="goal-title" placeholder="VD: Đạt 8.0 IELTS..." style="width:100%; padding:10px; border-radius:8px; border:1px solid #ccc; font-family:'Nunito'; box-sizing:border-box; margin-top:5px; font-size: 14px;">
                </div>
                <div>
                    <label style="font-weight:bold; font-size:13px; color:#555;">Thời gian dự kiến đạt được:</label>
                    <input type="date" id="goal-date" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ccc; font-family:'Nunito'; box-sizing:border-box; margin-top:5px; font-size: 14px;">
                </div>
                <div>
                    <label style="font-weight:bold; font-size:13px; color:#555;">Nội dung chi tiết:</label>
                    <textarea id="goal-content" rows="4" placeholder="Ghi chú rõ ràng những việc cậu cần làm để đạt được mục tiêu này nha..." style="width:100%; padding:10px; border-radius:8px; border:1px solid #ccc; font-family:'Nunito'; box-sizing:border-box; margin-top:5px; resize:vertical; font-size: 14px;"></textarea>
                </div>
                
                <button onclick="saveNewGoal()" style="background: linear-gradient(135deg, #e91e63 0%, #9c27b0 100%); padding: 12px; margin-top: 10px; width: 100%; border-radius: 10px; font-size: 15px;">💾 Lưu Mục Tiêu</button>
                <button onclick="renderGoalsModal()" class="btn-dialog-cancel" style="width: 100%;">Quay lại</button>
            </div>
        </div>
    `;
    modal.innerHTML = html;
}

// Lưu mục tiêu mới
function saveNewGoal() {
    const title = document.getElementById('goal-title').value.trim();
    const date = document.getElementById('goal-date').value;
    const content = document.getElementById('goal-content').value.trim();

    if (!title || !date || !content) {
        showCustomAlert("⚠️ Cậu nhớ điền đầy đủ Tên, Thời gian và Nội dung mục tiêu nha!");
        return;
    }

    let goals = JSON.parse(localStorage.getItem('myGoals')) || [];
    
    // Đếm thứ tự ID: Tự động lấy số lớn nhất + 1, nếu chưa có thì là 1
    let nextId = 1;
    if (goals.length > 0) {
        nextId = Math.max(...goals.map(g => g.id)) + 1;
    }

    const newGoal = {
        id: nextId,
        title: title,
        targetDate: date,
        content: content,
        status: 'pending' // Trạng thái mặc định: đang chờ
    };

    goals.push(newGoal);
    localStorage.setItem('myGoals', JSON.stringify(goals));
    
    showCustomAlert("✅ Tuyệt vời! Cậu đã tạo thành công mục tiêu mới. Quyết tâm hoàn thành đúng hạn nhé!", () => {
        renderGoalsModal();
    });
}

// Bấm nút Hoàn Thành Mục Tiêu
function completeGoal(id) {
    let goals = JSON.parse(localStorage.getItem('myGoals')) || [];
    let index = goals.findIndex(g => g.id === id);
    
    if (index > -1) {
        // Tận dụng bảng hỏi Custom Modal siêu đẹp đã tạo ở bước trước
        showCustomConfirm("Cậu chắc chắn là đã hoàn thành mục tiêu này rồi chứ? Tớ rất tự hào về cậu đấy! 🎉", 
            () => {
                goals[index].status = 'achieved';
                localStorage.setItem('myGoals', JSON.stringify(goals));
                
                // Random lời khen ngợi
                const congrats = [
                    "Chúc mừng cậu! Cậu đỉnh quá đi mất, tớ biết là cậu làm được mà! 🏆",
                    "Xuất sắc luôn! Hãy tự thưởng cho mình một chút đồ ăn ngon đi nha! 🍰",
                    "Wow, cậu đã đánh bại được thử thách này rồi! Tiếp tục giữ vững phong độ nhé! 🔥",
                    "Tớ phục cậu sát đất luôn đó! Một bước tiến lớn, chúc mừng nha! ✨"
                ];
                let randomCongrat = congrats[Math.floor(Math.random() * congrats.length)];
                
                showCustomAlert(randomCongrat, () => {
                    renderGoalsModal(); // Render lại để hiện dấu mộc xanh
                });
            }
        );
    }
}