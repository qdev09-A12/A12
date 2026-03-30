// ==========================================
// [File: pet.js] - QUẢN LÝ THÚ CƯNG & ĐIỂM DANH
// Đã thêm: Lưu tên độc lập & Khóa Pet 10 ngày
// ==========================================

(function initPetSystem() {
    // 1. TIÊU DIỆT BÓNG MA NHÂN VẬT CŨ TRONG HTML 
    const oldWrappers = ['qbot-wrapper', 'ai-face-wrapper'];
    oldWrappers.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
    });

    // 2. CHÈN CSS CHO MODAL & NÚT THÚ CƯNG
    const style = document.createElement('style');
    style.innerHTML = `
        .pet-btn-top {
            position: fixed; top: 20px; right: 20px; 
            width: 55px; height: 55px;
            background: linear-gradient(135deg, #ff9800 0%, #ff5252 100%);
            border: 2px solid #fff; border-radius: 50%;
            font-size: 24px; color: white;
            cursor: pointer; z-index: 9999999; 
            box-shadow: 0 4px 15px rgba(255, 152, 0, 0.5);
            transition: transform 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            display: flex; align-items: center; justify-content: center;
        }
        .pet-btn-top:hover { transform: scale(1.15) rotate(15deg); }
        
        .hide-pet { display: none !important; }

        .pet-preview-container { display: flex; align-items: center; justify-content: center; gap: 25px; margin-bottom: 20px; }
        .pet-nav-btn { background: none; border: none; font-size: 28px; cursor: pointer; color: #ff9800; transition: 0.2s; }
        .pet-nav-btn:hover { transform: scale(1.2); color: #ff5252; }
        .pet-avatar-box { width: 100px; height: 100px; background: #fff9e6; border-radius: 50%; border: 3px solid #ff9800; display: flex; align-items: center; justify-content: center; font-size: 55px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); position: relative; }
        
        /* Ổ khóa trên avatar nếu chưa mở khóa */
        .pet-lock-icon { position: absolute; font-size: 35px; color: rgba(0,0,0,0.6); z-index: 10; }

        .pet-name-group { display: flex; align-items: center; background: #f5f5f5; border-radius: 12px; padding: 8px 15px; margin-bottom: 25px; border: 1px solid #e0e0e0; }
        .pet-name-input { border: none; background: transparent; flex: 1; font-size: 16px; font-weight: 800; color: #333; outline: none; text-align: center; font-family: 'Nunito', sans-serif; }
        .pet-name-edit { cursor: pointer; color: #ff9800; font-size: 18px; padding: 5px;}
        .pet-name-edit:hover { color: #ff5252; }

        .attendance-section { border-top: 2px dashed #ddd; padding-top: 25px; }
        .progress-container { width: 100%; height: 16px; background: #e0e0e0; border-radius: 10px; position: relative; margin: 40px 0 25px 0; }
        .progress-bar { height: 100%; background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%); border-radius: 10px; transition: width 0.8s cubic-bezier(0.25, 1, 0.5, 1); }
        .progress-tooltip {
            position: absolute; top: -35px; transform: translateX(-50%);
            background: #ff4757; color: white; padding: 4px 10px; border-radius: 8px;
            font-size: 12px; font-weight: bold; white-space: nowrap; 
            transition: left 0.8s cubic-bezier(0.25, 1, 0.5, 1);
            box-shadow: 0 4px 6px rgba(255, 71, 87, 0.3);
        }
        .progress-tooltip::after {
            content: ""; position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
            border-width: 5px; border-style: solid; border-color: #ff4757 transparent transparent transparent;
        }
        
        .btn-attend { width: 100%; background: #28a745; color: white; border: none; padding: 12px; border-radius: 12px; font-weight: 800; cursor: pointer; font-size: 15px; font-family: 'Nunito'; box-shadow: 0 4px 10px rgba(40, 167, 69, 0.3); transition: 0.3s; }
        .btn-attend:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(40, 167, 69, 0.4); }
        .btn-attend:disabled { background: #9e9e9e; cursor: not-allowed; box-shadow: none; transform: none; }
    `;
    document.head.appendChild(style);

    // 3. TẠO NÚT PET Ở GÓC PHẢI TRÊN (Xóa nút cũ nếu bị trùng)
    const oldBtn = document.querySelector('.pet-btn-top');
    if (oldBtn) oldBtn.remove();

    const btn = document.createElement('button');
    btn.className = 'pet-btn-top';
    btn.innerHTML = '<i class="fa-solid fa-paw"></i>';
    btn.onclick = () => window.openPetModal();
    document.body.appendChild(btn);

    // 4. QUẢN LÝ DỮ LIỆU PET (LƯU TÊN ĐỘC LẬP & LƯU ĐIỂM DANH)
    const PET_LIST = [
        { id: 'chibi', defaultName: 'Bé Chibi', icon: '👧', wrapperId: 'hkit-wrapper' }, 
        { id: 'cat', defaultName: 'Mèo Cam', icon: '🐱', wrapperId: 'cat-wrapper' }     
    ];
    
    // Tải danh sách tên đã lưu, nếu chưa có thì tạo mảng rỗng
    let savedPetNames = JSON.parse(localStorage.getItem('savedPetNames')) || {};
    
    // Hàm lấy tên chuẩn của từng nhân vật
    function getPetName(index) {
        const petId = PET_LIST[index].id;
        return savedPetNames[petId] || PET_LIST[index].defaultName;
    }

    let currentPetIndex = parseInt(localStorage.getItem('selectedPetIndex')) || 0;
    let attendanceDays = parseInt(localStorage.getItem('attendanceDays')) || 0;
    let lastAttend = localStorage.getItem('lastAttend') || "";

    // Đảm bảo không vượt quá 10 ngày cho thanh tiến trình
    const MAX_DAYS = 10;

    // Hàm giấu nhân vật cực mạnh
    window.applyPetVisibility = function() {
        PET_LIST.forEach((pet, index) => {
            const wrapper = document.getElementById(pet.wrapperId);
            if (wrapper) {
                if (index === currentPetIndex) {
                    wrapper.classList.remove('hide-pet');
                } else {
                    wrapper.classList.add('hide-pet');
                }
            }
        });
    };

    // Vòng lặp kiểm tra liên tục lúc khởi động để giấu nhân vật bị thừa
    applyPetVisibility();
    let visibilityCheckCount = 0;
    let visibilityInterval = setInterval(() => {
        applyPetVisibility();
        visibilityCheckCount++;
        if(visibilityCheckCount > 10) clearInterval(visibilityInterval);
    }, 500);

    // 5. CÁC HÀM MỞ GIAO DIỆN
    window.openPetModal = function() {
        let modal = document.getElementById('petModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'custom-modal overlay';
            modal.id = 'petModal';
            document.body.appendChild(modal);
        }

        const today = new Date().toLocaleDateString('vi-VN');
        const hasAttended = (lastAttend === today);
        
        // Tính phần trăm thanh ngang (Tối đa 100%)
        let progressPercent = (attendanceDays / MAX_DAYS) * 100;
        if (progressPercent > 100) progressPercent = 100;

        let html = `
            <div class="modal-content" style="max-width: 380px; padding: 30px 25px;">
                <span class="close-btn" onclick="document.getElementById('petModal').remove()">&times;</span>
                <h3 style="color: #ff9800; margin-top:0; text-align: center;">Phòng Thay Đồ</h3>
                
                <div class="pet-preview-container">
                    <button class="pet-nav-btn" onclick="changePet(-1)"><i class="fa-solid fa-chevron-left"></i></button>
                    <div class="pet-avatar-box" id="pet-avatar-preview">
                        ${PET_LIST[currentPetIndex].icon}
                    </div>
                    <button class="pet-nav-btn" onclick="changePet(1)"><i class="fa-solid fa-chevron-right"></i></button>
                </div>

                <div class="pet-name-group">
                    <input type="text" id="pet-name-input" class="pet-name-input" value="${getPetName(currentPetIndex)}">
                    <i class="fa-solid fa-pen pet-name-edit" onclick="document.getElementById('pet-name-input').focus()" title="Sửa tên"></i>
                </div>

                <div class="attendance-section">
                    <h4 style="margin: 0 0 10px 0; color: #555; text-align: center;">Hành Trình Mở Khóa (${MAX_DAYS} Ngày)</h4>
                    
                    <div class="progress-container">
                        <div class="progress-tooltip" id="prog-tooltip" style="left: ${progressPercent}%">${attendanceDays} Ngày</div>
                        <div class="progress-bar" id="prog-bar" style="width: ${progressPercent}%"></div>
                    </div>

                    <button id="btn-attend" class="btn-attend" ${hasAttended ? 'disabled' : ''} onclick="doAttendance()">
                        ${hasAttended ? 'Đã điểm danh hôm nay ✔️' : '<i class="fa-solid fa-calendar-check"></i> Điểm Danh Ngay'}
                    </button>
                </div>
            </div>
        `;
        modal.innerHTML = html;
        
        const nameInput = document.getElementById('pet-name-input');
        nameInput.addEventListener('blur', savePetName);
        nameInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') nameInput.blur(); });
    }

    // ĐỔI NHÂN VẬT VÀ KIỂM TRA ĐIỀU KIỆN MỞ KHÓA
    window.changePet = function(direction) {
        let nextIndex = currentPetIndex + direction;
        if(nextIndex < 0) nextIndex = PET_LIST.length - 1;
        if(nextIndex >= PET_LIST.length) nextIndex = 0;
        
        // KIỂM TRA MỞ KHÓA: Nếu đòi chuyển sang Mèo Cam (Index = 1) mà chưa đủ 10 ngày
        if (nextIndex === 1 && attendanceDays < MAX_DAYS) {
            let bubbleId = currentPetIndex === 0 ? 'hkit-speech-bubble' : 'cat-speech-bubble';
            const bubble = document.getElementById(bubbleId);
            if (bubble) {
                bubble.innerText = "🔒 Phải điểm danh đủ 10 ngày tớ mới gọi Mèo Cam ra cho cậu nha!";
                bubble.classList.add("visible");
                setTimeout(() => bubble.classList.remove("visible"), 20000);
            }
            
            // Lắc avatar để báo lỗi
            const avatarBox = document.getElementById('pet-avatar-preview');
            if(avatarBox) {
                avatarBox.style.transform = "translateX(-10px)";
                setTimeout(() => avatarBox.style.transform = "translateX(10px)", 100);
                setTimeout(() => avatarBox.style.transform = "translateX(0)", 200);
            }
            return; // Dừng lại, không cho đổi
        }

        // Nếu đủ điều kiện, cho phép đổi
        currentPetIndex = nextIndex;
        document.getElementById('pet-avatar-preview').innerText = PET_LIST[currentPetIndex].icon;
        localStorage.setItem('selectedPetIndex', currentPetIndex);
        
        // Tải tên riêng của pet vừa chọn lên ô input
        const nameInput = document.getElementById('pet-name-input');
        if(nameInput) nameInput.value = getPetName(currentPetIndex);

        applyPetVisibility(); 
    }

    // LƯU TÊN ĐỘC LẬP CHO TỪNG NHÂN VẬT
    window.savePetName = function() {
        const input = document.getElementById('pet-name-input');
        const petId = PET_LIST[currentPetIndex].id;
        let newName = input.value.trim() || PET_LIST[currentPetIndex].defaultName;
        
        input.value = newName;
        
        // Cập nhật vào JSON Object và lưu vào LocalStorage
        savedPetNames[petId] = newName;
        localStorage.setItem('savedPetNames', JSON.stringify(savedPetNames));
        
        let bubbleId = currentPetIndex === 0 ? 'hkit-speech-bubble' : 'cat-speech-bubble';
        const bubble = document.getElementById(bubbleId);
        if (bubble) {
            bubble.innerText = `Tên mới của tớ là ${newName} đó nha! ✨`;
            bubble.classList.add("visible");
            setTimeout(() => bubble.classList.remove("visible"), 5000);
        }
    }

    // XỬ LÝ ĐIỂM DANH
    window.doAttendance = function() {
        if (attendanceDays >= MAX_DAYS) {
            alert("Chúc mừng! Cậu đã hoàn thành xuất sắc 10 ngày điểm danh và thu thập đủ Thú Cưng rồi!");
            return;
        }
        
        const today = new Date().toLocaleDateString('vi-VN');
        attendanceDays++;
        lastAttend = today;
        
        localStorage.setItem('attendanceDays', attendanceDays);
        localStorage.setItem('lastAttend', lastAttend);
        
        let progressPercent = (attendanceDays / MAX_DAYS) * 100;
        
        document.getElementById('prog-bar').style.width = progressPercent + '%';
        const tooltip = document.getElementById('prog-tooltip');
        tooltip.style.left = progressPercent + '%';
        tooltip.innerText = attendanceDays + ' Ngày';
        
        const btn = document.getElementById('btn-attend');
        btn.disabled = true;
        btn.innerHTML = 'Đã điểm danh hôm nay ✔️';

        let bubbleId = currentPetIndex === 0 ? 'hkit-speech-bubble' : 'cat-speech-bubble';
        const bubble = document.getElementById(bubbleId);
        if (bubble) {
            bubble.innerText = `Cậu đã điểm danh ngày ${attendanceDays}! Cố lên nhé! ❤️`;
            bubble.classList.add("visible");
            setTimeout(() => bubble.classList.remove("visible"), 5000);
        }

        // Báo hỷ nếu vừa đạt đủ mốc 10 ngày
        if (attendanceDays === MAX_DAYS) {
            setTimeout(() => {
                alert("🎉 Tuyệt vời! Cậu đã điểm danh đủ 10 ngày. Mèo Cam đã được MỞ KHÓA, hãy bấm nút Đổi Nhân Vật để dùng nha!");
            }, 1000);
        }
    }

    // 🟢 GHI ĐÈ HIỆU ỨNG GÕ PHÍM TOÀN HỆ THỐNG 🟢
    window.startFaceTyping = function() {
        const chibi = document.getElementById('hkit-character');
        const cat = document.getElementById('cat-character');
        
        if(chibi && !chibi.parentElement.classList.contains('hide-pet')) {
            chibi.classList.add('is-typing');
            document.getElementById('hkit-speech-bubble').classList.remove("visible");
        }
        if(cat && !cat.parentElement.classList.contains('hide-pet')) {
            cat.classList.add('is-typing');
            document.getElementById('cat-speech-bubble').classList.remove("visible");
        }
    };

    window.stopFaceTyping = function() {
        const chibi = document.getElementById('hkit-character');
        const cat = document.getElementById('cat-character');
        if(chibi) chibi.classList.remove('is-typing');
        if(cat) cat.classList.remove('is-typing');
    };

    window.startFaceSummarizing = function() {
        window.startFaceTyping(); 
        let msg = currentPetIndex === 0 ? "Để tớ đọc và tóm tắt giúp cậu nhé... 📝✨" : "Mèo cam tóm tắt cho cậu nè! Đợi xíu nha... 📝";
        let bubbleId = currentPetIndex === 0 ? 'hkit-speech-bubble' : 'cat-speech-bubble';
        
        let bubble = document.getElementById(bubbleId);
        if(bubble) { 
            bubble.innerText = msg; 
            bubble.classList.add("visible"); 
        }
    };
})();