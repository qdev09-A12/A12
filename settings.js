// ==========================================
// [File: settings.js] - CÀI ĐẶT HỆ THỐNG
// Giọng nói AI & Âm lượng nhạc nền
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    // 1. CHÈN CSS CHO GIAO DIỆN CÀI ĐẶT
    const style = document.createElement('style');
    style.innerHTML = `
        /* Nút Cài đặt góc dưới bên trái */
        #settings-btn-bottom {
            position: fixed; bottom: 20px; left: 20px;
            height: 45px; border-radius: 25px;
            background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            color: #333; border: none; cursor: pointer;
            z-index: 999999; box-shadow: 0 4px 15px rgba(67, 233, 123, 0.4);
            display: flex; align-items: center; justify-content: center;
            padding: 0 15px; transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            overflow: hidden; white-space: nowrap;
        }
        #settings-btn-bottom:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(67, 233, 123, 0.5); }
        #settings-btn-bottom i { font-size: 20px; transition: transform 0.5s; }
        #settings-btn-bottom:hover i { transform: rotate(90deg); }
        
        /* Chữ Setting trượt ra/vào */
        #settings-btn-bottom span {
            max-width: 0; opacity: 0; margin-left: 0;
            transition: all 0.4s ease; font-weight: 800; font-family: 'Nunito', sans-serif;
        }
        #settings-btn-bottom.expanded span {
            max-width: 100px; opacity: 1; margin-left: 10px;
        }

        /* Tùy chỉnh Modal Cài Đặt */
        .setting-group { margin-bottom: 25px; text-align: left; }
        .setting-group label { display: block; font-weight: 800; color: #555; margin-bottom: 10px; font-size: 15px; }
        
        /* Nút Toggle Chế độ trả lời */
        .mode-toggles { display: flex; background: #f1f1f1; border-radius: 12px; padding: 5px; gap: 5px; }
        .mode-btn { 
            flex: 1; padding: 10px; border: none; border-radius: 8px; font-weight: bold; 
            font-family: 'Nunito'; cursor: pointer; transition: 0.3s; background: transparent; color: #777;
        }
        .mode-btn.active { background: #fff; color: #764ba2; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

        /* Thanh trượt Âm lượng cực đẹp (Range Slider) */
        .custom-slider {
            -webkit-appearance: none; width: 100%; height: 8px; border-radius: 5px;
            background: #e0e0e0; outline: none; transition: 0.2s;
        }
        .custom-slider::-webkit-slider-thumb {
            -webkit-appearance: none; appearance: none;
            width: 22px; height: 22px; border-radius: 50%;
            background: #ff4757; cursor: pointer; border: 3px solid #fff;
            box-shadow: 0 2px 6px rgba(0,0,0,0.2); transition: 0.2s;
        }
        .custom-slider::-webkit-slider-thumb:hover { transform: scale(1.2); }
        
        /* Màu riêng cho thanh AI và thanh Nhạc */
        #slider-ai-vol::-webkit-slider-thumb { background: #764ba2; }
        #slider-music-vol::-webkit-slider-thumb { background: #ff9800; }
    `;
    document.head.appendChild(style);

    // 2. TẠO NÚT BẤM GÓC DƯỚI TRÁI
    const btn = document.createElement('button');
    btn.id = 'settings-btn-bottom';
    btn.innerHTML = '<i class="fa-solid fa-gear"></i><span>Cài Đặt</span>';
    btn.onclick = openSettingsModal;
    document.body.appendChild(btn);

    // 3. ĐỒNG BỘ NÚT VỚI THANH SIDEBAR
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        // Quan sát xem sidebar có được thêm/mất class 'open' không
        const observer = new MutationObserver(() => {
            if (sidebar.classList.contains('open')) {
                btn.classList.add('expanded'); // Hiện chữ Setting
            } else {
                btn.classList.remove('expanded'); // Chỉ còn icon
            }
        });
        observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    }

    // 4. QUẢN LÝ TRẠNG THÁI (Lấy từ LocalStorage)
    let aiMode = localStorage.getItem('aiResponseType') || 'text'; // 'text' hoặc 'voice'
    let aiVolume = parseFloat(localStorage.getItem('aiVoiceVolume')) || 1.0; // 0.0 -> 1.0
    let musicVolume = parseInt(localStorage.getItem('bgMusicVolume'));
    if (isNaN(musicVolume)) musicVolume = 50; // 0 -> 100

    // 5. GIAO DIỆN MODAL CÀI ĐẶT
    function openSettingsModal() {
        let modal = document.getElementById('settingsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'custom-modal overlay';
            modal.id = 'settingsModal';
            document.body.appendChild(modal);
        }

        let html = `
            <div class="modal-content" style="max-width: 400px; padding: 30px;">
                <span class="close-btn" onclick="document.getElementById('settingsModal').remove()">&times;</span>
                <h3 style="color: #43e97b; margin-top:0; text-align: center;"><i class="fa-solid fa-sliders"></i> Tùy Chỉnh Hệ Thống</h3>
                
                <div class="setting-group" style="margin-top: 25px;">
                    <label>Cách AI phản hồi</label>
                    <div class="mode-toggles">
                        <button class="mode-btn ${aiMode === 'text' ? 'active' : ''}" onclick="setAIMode('text', this)"> Văn bản</button>
                        <button class="mode-btn ${aiMode === 'voice' ? 'active' : ''}" onclick="setAIMode('voice', this)"> Phát âm</button>
                    </div>
                    <p style="font-size: 12px; color: #888; margin-top: 8px;">*Phát âm sử dụng AI Neural đọc có cảm xúc.</p>
                </div>

                <div class="setting-group">
                    <label> Âm lượng Giọng nói AI: <span id="lbl-ai-vol">${Math.round(aiVolume * 100)}%</span></label>
                    <input type="range" id="slider-ai-vol" class="custom-slider" min="0" max="1" step="0.1" value="${aiVolume}" oninput="updateAIVolume(this.value)">
                </div>

                <div class="setting-group">
                    <label><i class="fa-solid fa-music" style="color: #ff9800;"></i> Âm lượng Nhạc nền: <span id="lbl-music-vol">${musicVolume}%</span></label>
                    <input type="range" id="slider-music-vol" class="custom-slider" min="0" max="100" step="1" value="${musicVolume}" oninput="updateMusicVolume(this.value)">
                </div>
            </div>
        `;
        modal.innerHTML = html;
    }

    // --- CÁC HÀM XỬ LÝ LƯU CÀI ĐẶT ---
    window.setAIMode = function(mode, btnElement) {
        aiMode = mode;
        localStorage.setItem('aiResponseType', mode);
        
        // Đổi màu nút
        const btns = btnElement.parentElement.querySelectorAll('.mode-btn');
        btns.forEach(b => b.classList.remove('active'));
        btnElement.classList.add('active');
    }

    window.updateAIVolume = function(val) {
        aiVolume = parseFloat(val);
        localStorage.setItem('aiVoiceVolume', aiVolume);
        document.getElementById('lbl-ai-vol').innerText = Math.round(aiVolume * 100) + '%';
    }

    window.updateMusicVolume = function(val) {
        musicVolume = parseInt(val);
        localStorage.setItem('bgMusicVolume', musicVolume);
        document.getElementById('lbl-music-vol').innerText = musicVolume + '%';
        
        // Can thiệp trực tiếp vào Video Youtube Đang Phát (Nếu có)
        if (window.ytPlayer && typeof window.ytPlayer.setVolume === 'function') {
            window.ytPlayer.setVolume(musicVolume);
        }
    }
});