// ==========================================
// [File: chat.js] - HỆ THỐNG TRÒ CHUYỆN VIP
// ĐÃ FIX LỖI GIẬT NHÁY KHI LOAD TIN NHẮN MỚI
// ==========================================

// CHẠY TRỰC TIẾP TẠO STYLE
const style = document.createElement('style');
style.innerHTML = `
    /* Hiệu ứng mượt mà */
    @keyframes slideUpFade {
        from { opacity: 0; transform: translateY(15px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    /* Danh sách bạn bè */
    .chat-friend-card {
        display: flex; align-items: center; background: rgba(255, 255, 255, 0.7);
        padding: 15px; border-radius: 16px; margin-bottom: 12px;
        border: 1px solid rgba(255,255,255,0.9); cursor: pointer;
        transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        backdrop-filter: blur(5px);
        box-shadow: 0 4px 15px rgba(0,0,0,0.02);
    }
    .chat-friend-card:hover {
        transform: translateY(-3px) scale(1.01);
        background: #fff;
        box-shadow: 0 10px 25px rgba(161, 140, 209, 0.2);
        border-color: #fbc2eb;
    }
    
    /* Cấu trúc Khung Chat (Có hình nền chìm) */
    .chat-room-container {
        display: flex; flex-direction: column; height: 100%;
        background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%); 
        border-radius: 20px; overflow: hidden;
        position: relative;
    }
    
    /* Hoa văn nền chat mờ ảo */
    .chat-room-bg {
        position: absolute; top: 0; left: 0; right: 0; bottom: 0;
        opacity: 0.04; z-index: 0; pointer-events: none;
        background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    }

    .chat-header {
        background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(10px);
        padding: 15px 20px; border-bottom: 1px solid rgba(255,255,255,0.5);
        display: flex; align-items: center; gap: 15px; z-index: 1;
        box-shadow: 0 2px 10px rgba(0,0,0,0.03);
    }

    .chat-history {
        flex: 1; padding: 20px; overflow-y: auto;
        display: flex; flex-direction: column; gap: 15px; z-index: 1;
    }

    /* Bong bóng tin nhắn */
    .msg-bubble-wrap { animation: slideUpFade 0.3s ease forwards; display: flex; flex-direction: column; max-width: 75%; }
    .msg-bubble-wrap.me { align-self: flex-end; align-items: flex-end; }
    .msg-bubble-wrap.friend { align-self: flex-start; align-items: flex-start; }

    .chat-msg-bubble {
        padding: 12px 16px; border-radius: 20px; font-size: 14.5px; font-weight: 600;
        line-height: 1.5; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        word-wrap: break-word; position: relative;
    }
    .msg-bubble-wrap.me .chat-msg-bubble {
        background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
        color: white; border-bottom-right-radius: 4px;
    }
    .msg-bubble-wrap.friend .chat-msg-bubble {
        background: #ffffff; color: #2d3436; border-bottom-left-radius: 4px;
        border: 1px solid #f0f0f0;
    }
    
    .chat-msg-time { font-size: 11px; color: #a4b0be; margin-top: 5px; font-weight: 700; }

    /* Khu vực nhập liệu */
    .chat-input-wrapper {
        background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(10px);
        padding: 15px; display: flex; gap: 12px; align-items: center;
        border-top: 1px solid rgba(255,255,255,0.5); z-index: 1;
    }
    .chat-input-wrapper input {
        flex: 1; padding: 14px 20px; border-radius: 25px;
        border: 2px solid #eef0f5; background: #f8fafc;
        outline: none; font-family: 'Nunito', sans-serif; transition: 0.3s; font-weight: 600;
    }
    .chat-input-wrapper input:focus { border-color: #a18cd1; background: #fff; box-shadow: 0 0 0 4px rgba(161,140,209,0.1); }
    
    .chat-icon-btn {
        background: #f8fafc; border: 1px solid #eef0f5; width: 42px; height: 42px;
        border-radius: 50%; font-size: 20px; cursor: pointer; color: #fbc2eb; 
        transition: 0.2s; display: flex; align-items: center; justify-content: center;
    }
    .chat-icon-btn:hover { background: #fff; transform: scale(1.1) rotate(10deg); color: #a18cd1; border-color: #a18cd1; }

    .chat-send-btn {
        background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
        color: white; border: none; width: 46px; height: 46px;
        border-radius: 50%; cursor: pointer; transition: 0.3s;
        display: flex; align-items: center; justify-content: center; font-size: 16px;
        box-shadow: 0 4px 12px rgba(161,140,209,0.3);
    }
    .chat-send-btn:hover { transform: translateY(-2px) scale(1.05); box-shadow: 0 6px 15px rgba(161,140,209,0.5); }
`;
document.head.appendChild(style);

let currentChatTarget = null;
let chatPollingInterval = null;
let lastMessageCount = 0; // 🟢 Biến theo dõi số lượng tin nhắn

// DANH SÁCH BẠN BÈ
window.openFriendList = async function() {
    if (chatPollingInterval) clearInterval(chatPollingInterval);
    
    const modal = document.getElementById('friendModal');
    modal.innerHTML = `
        <div class="fr-modal-content" style="max-width: 500px; padding: 25px; height: 80vh; display: flex; flex-direction: column;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f8fafc; padding-bottom: 15px; margin-bottom: 20px;">
                <div style="display: flex; gap: 12px; align-items: center;">
                    <span class="fr-header-icon" onclick="renderMainPage(document.getElementById('friendModal'))" title="Quay lại"><i class="fa-solid fa-arrow-left"></i></span>
                    <h3 style="margin: 0; color: #00b894; font-size: 18px;"><i class="fa-solid fa-user-group"></i> Bạn Bè Của Tôi</h3>
                </div>
                <span class="fr-header-icon fr-close" onclick="document.getElementById('friendModal').remove()" title="Đóng">&times;</span>
            </div>
            <div id="friends-list" style="flex: 1; overflow-y: auto; padding-right: 5px;">
                <div style="text-align: center; color: #b2bec3; margin-top: 50px;">
                    <i class="fa-solid fa-spinner fa-spin" style="font-size: 30px; margin-bottom: 10px;"></i><br>Đang tải danh sách... 
                </div>
            </div>
        </div>
    `;

    const res = await askPython('get_friends_list', { current_user: currentLoggedUser.username });
    if (res.result_status === 'success') {
        const listDiv = document.getElementById('friends-list');
        listDiv.innerHTML = '';
        if (res.data.length === 0) {
            listDiv.innerHTML = '<div style="text-align:center; padding: 40px 0;"><i class="fa-solid fa-user-xmark" style="font-size: 45px; color: #dfe6e9; margin-bottom: 15px;"></i><br><span style="color:#b2bec3;">Bạn chưa kết bạn với ai cả!</span></div>';
            return;
        }

        res.data.forEach(f => {
            let avatarIcon = f.gender === 'Nữ' ? '👩' : (f.gender === 'Nam' ? '👨' : '👤');
            listDiv.innerHTML += `
                <div class="chat-friend-card" onclick="openChatRoom('${f.username}', '${f.fullname}')">
                    <div style="width: 50px; height: 50px; border-radius: 50%; background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%); display: flex; align-items: center; justify-content: center; font-size: 24px; border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.05); margin-right: 15px;">${avatarIcon}</div>
                    <div style="flex: 1;">
                        <h4 style="margin: 0; color: #2d3436; font-size: 16px; font-weight: 800;">${f.fullname}</h4>
                        <span style="font-size: 12px; color: #a4b0be; font-weight: 600;">@${f.username}</span>
                    </div>
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: #e3f2fd; color: #1976d2; display: flex; align-items: center; justify-content: center; font-size: 18px;"><i class="fa-brands fa-facebook-messenger"></i></div>
                </div>
            `;
        });
    }
}

// PHÒNG CHAT
window.openChatRoom = async function(targetUsername, targetFullname) {
    currentChatTarget = targetUsername;
    lastMessageCount = 0; // 🟢 Reset bộ đếm khi mở phòng mới

    const modal = document.getElementById('friendModal');
    const firstLetter = targetFullname.charAt(0).toUpperCase();

    modal.innerHTML = `
        <div class="fr-modal-content" style="max-width: 550px; height: 85vh; padding: 0; display: flex; flex-direction: column; overflow: hidden; position: relative;">
            
            <div class="chat-room-container">
                <div class="chat-room-bg"></div>
                
                <div class="chat-header">
                    <span class="fr-header-icon" onclick="openFriendList()" title="Quay lại"><i class="fa-solid fa-arrow-left"></i></span>
                    <div style="width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 20px; box-shadow: 0 2px 8px rgba(161,140,209,0.3); border: 2px solid #fff;">
                        ${firstLetter}
                    </div>
                    <div style="flex: 1; overflow: hidden;">
                        <h3 style="margin: 0; font-size: 17px; color: #2d3436; font-weight: 800; white-space: nowrap; text-overflow: ellipsis; overflow: hidden;">${targetFullname}</h3>
                        <div style="display: flex; align-items: center; gap: 5px; font-size: 11px; color: #00b894; font-weight: 700;">
                            <div style="width: 8px; height: 8px; background: #00b894; border-radius: 50%; box-shadow: 0 0 5px #00b894; animation: pulse 2s infinite;"></div> Đang hoạt động
                        </div>
                    </div>
                    <span class="fr-header-icon fr-close" onclick="closeChatModal()" title="Đóng">&times;</span>
                </div>

                <div class="chat-history" id="chat-history">
                    <div style="text-align: center; color: #a4b0be; margin: auto;" id="chat-loading-text">
                        <i class="fa-solid fa-comment-dots fa-bounce" style="font-size: 35px; margin-bottom: 10px; color: #dfe6e9;"></i><br>
                        <span style="font-weight: 600;">Đang tải tin nhắn...</span>
                    </div>
                </div>
                
                <div class="chat-input-wrapper">
                    <button class="chat-icon-btn" onclick="showEmojiHint()" title="Chèn Icon"><i class="fa-regular fa-face-smile"></i></button>
                    <input type="text" id="chat-msg-input" placeholder="Nhắn gì đó cho ${firstLetter}..." onkeypress="if(event.key === 'Enter') sendChatMessage()">
                    <button class="chat-send-btn" onclick="sendChatMessage()"><i class="fa-solid fa-paper-plane"></i></button>
                </div>
            </div>
        </div>
    `;

    loadMessages(); 
    chatPollingInterval = setInterval(loadMessages, 3000); 
}

// 🟢 THUẬT TOÁN LOAD TIN NHẮN THÔNG MINH (Chỉ vẽ thêm, không xóa vẽ lại)
async function loadMessages() {
    if (!currentChatTarget) return;
    const res = await askPython('get_messages', { current_user: currentLoggedUser.username, target_user: currentChatTarget });
    
    if (res.result_status === 'success') {
        const historyDiv = document.getElementById('chat-history');
        if(!historyDiv) return; 
        
        const messages = res.data;

        // Xử lý khi phòng chat chưa có tin nhắn nào
        if (messages.length === 0) {
            if (lastMessageCount === 0 && !historyDiv.innerHTML.includes('vẫy tay chào nhau')) {
                historyDiv.innerHTML = '<div id="empty-msg" style="text-align:center; color:#b2bec3; margin: auto; font-weight: 600; background: rgba(255,255,255,0.7); padding: 10px 20px; border-radius: 20px; border: 1px solid #fff; z-index: 2;">Hãy vẫy tay chào nhau đi nào! 👋</div>';
            }
            return;
        }

        // Chỉ xử lý nếu có tin nhắn mới (Số lượng hiện tại lớn hơn đợt load trước)
        if (messages.length > lastMessageCount) {
            
            // Xóa chữ "Đang tải" ban đầu nếu có
            if (lastMessageCount === 0) {
                historyDiv.innerHTML = ''; 
            }

            // Xóa các bong bóng "Đang gửi..." tạm thời (nếu có)
            const tempMsgs = historyDiv.querySelectorAll('.temp-msg');
            tempMsgs.forEach(msg => msg.remove());

            // Kiểm tra xem user có đang lướt lên xem tin nhắn cũ không (để khỏi tự cuộn xuống làm phiền họ)
            const isScrolledToBottom = historyDiv.scrollHeight - historyDiv.clientHeight <= historyDiv.scrollTop + 50;

            // Nối tiếp các tin nhắn MỚI VÀO CUỐI bằng insertAdjacentHTML (Không đụng vào các tin cũ)
            let newHtml = '';
            for (let i = lastMessageCount; i < messages.length; i++) {
                const msg = messages[i];
                const isMe = msg.sender === currentLoggedUser.username;
                newHtml += `
                    <div class="msg-bubble-wrap ${isMe ? 'me' : 'friend'}">
                        <div class="chat-msg-bubble">${msg.text}</div>
                        <span class="chat-msg-time">${msg.time}</span>
                    </div>
                `;
            }

            historyDiv.insertAdjacentHTML('beforeend', newHtml);
            lastMessageCount = messages.length; // Cập nhật lại mốc đếm

            // Tự động cuộn xuống đáy tin nhắn
            if (isScrolledToBottom || lastMessageCount === messages.length) {
                setTimeout(() => historyDiv.scrollTop = historyDiv.scrollHeight, 50);
            }
        }
    }
}

// 🟢 GỬI TIN NHẮN (Dùng insertAdjacentHTML không gây giật màn hình)
window.sendChatMessage = async function() {
    const inputEl = document.getElementById('chat-msg-input');
    const text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = ''; 
    
    const historyDiv = document.getElementById('chat-history');
    
    // Xóa thẻ vẫy tay nếu có
    const emptyMsg = document.getElementById('empty-msg');
    if (emptyMsg) emptyMsg.remove();
    
    // Thêm bong bóng tạm thời bằng insertAdjacentHTML (Tuyệt đối không dùng innerHTML +=)
    historyDiv.insertAdjacentHTML('beforeend', `
        <div class="msg-bubble-wrap me temp-msg" style="opacity: 0.7;">
            <div class="chat-msg-bubble">${text}</div>
            <span class="chat-msg-time">Đang gửi...</span>
        </div>
    `);
    historyDiv.scrollTop = historyDiv.scrollHeight;

    await askPython('send_message', { current_user: currentLoggedUser.username, target_user: currentChatTarget, text: text });
    loadMessages(); 
}

window.closeChatModal = function() {
    if (chatPollingInterval) clearInterval(chatPollingInterval);
    document.getElementById('friendModal').remove();
}

window.showEmojiHint = function() {
    alert("💡 Mẹo: Để mở bảng thả Icon (Emoji) của máy tính:\n- Nếu dùng Windows: Bấm tổ hợp phím [Windows] + [Dấu chấm]\n- Nếu dùng Macbook: Bấm [Cmd] + [Ctrl] + [Space]\n- Nếu dùng Điện thoại: Dùng trực tiếp bàn phím điện thoại nhé!");
    document.getElementById('chat-msg-input').focus();
}