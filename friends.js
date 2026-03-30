// ==========================================
// [File: friends.js] - LOGIC MẠNG XÃ HỘI
// BẢN HOÀN CHỈNH - GIAO DIỆN KÍNH MỜ + HỒ SƠ
// ==========================================

// CHẠY TRỰC TIẾP KHÔNG DÙNG DOMContentLoaded
const friendBtn = document.createElement('button');
friendBtn.id = 'friend-toggle';
friendBtn.innerHTML = '<i class="fa-solid fa-users"></i>';
friendBtn.title = "Cộng đồng";
friendBtn.onclick = openFriendApp;

Object.assign(friendBtn.style, {
    position: 'fixed', top: '20px', right: '160px',
    width: '45px', height: '45px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%)',
    color: '#333', border: 'none', cursor: 'pointer',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)', zIndex: '999999',
    fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.3s ease'
});
friendBtn.onmouseover = () => friendBtn.style.transform = 'scale(1.1)';
friendBtn.onmouseout = () => friendBtn.style.transform = 'scale(1)';
document.body.appendChild(friendBtn);

let currentLoggedUser = null;
let allUsersData = [];

// 🟢 HÀM GIAO TIẾP PYTHON 
async function askPython(command, payload) {
    return new Promise((resolve) => {
        const taskId = "fr_" + Date.now().toString();
        window.db.ref('tasks/' + taskId).set({ command, payload, status: 'pending' });
        const ref = window.db.ref('tasks/' + taskId);
        ref.on('value', (snap) => {
            const val = snap.val();
            if (val && val.status === 'completed') {
                ref.off(); resolve(val);
            }
        });
    });
}

function openFriendApp() {
    let modal = document.getElementById('friendModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'custom-modal overlay';
        modal.id = 'friendModal';
        modal.style.zIndex = "9999999"; 
        document.body.appendChild(modal);
    }
    if (!currentLoggedUser) renderAuthForm(modal);
    else renderMainPage(modal);
}

// 🟢 FORM ĐĂNG NHẬP / ĐĂNG KÝ
function renderAuthForm(modal) {
    let savedUser = localStorage.getItem('fr_saved_user') || '';
    let savedPass = localStorage.getItem('fr_saved_pass') || '';
    let isChecked = savedUser ? 'checked' : '';

    modal.innerHTML = `
        <div class="fr-modal-content" style="max-width: 420px; padding: 0;">
            <div style="padding: 20px; background: linear-gradient(to right, #f8fafc, #fff); border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0; color: #2d3436; font-weight: 800;"><i class="fa-solid fa-fingerprint" style="color:#a18cd1;"></i> Cổng Xác Thực</h3>
                <span class="fr-header-icon fr-close" onclick="document.getElementById('friendModal').remove()" title="Đóng">&times;</span>
            </div>
            
            <div style="display: flex; background: #f8fafc; border-bottom: 1px solid #eee;">
                <button class="tab-btn active" id="tab-login" onclick="switchTab('login')" style="flex:1; padding:15px; border:none; background:transparent; font-weight:bold; color:#a18cd1; border-bottom:3px solid #a18cd1;">ĐĂNG NHẬP</button>
                <button class="tab-btn" id="tab-register" onclick="switchTab('register')" style="flex:1; padding:15px; border:none; background:transparent; font-weight:bold; color:#b2bec3;">ĐĂNG KÝ</button>
            </div>
            
            <div style="padding: 30px;">
                <div id="form-login">
                    <input type="text" id="l-user" class="fr-input" placeholder="Tên người dùng (@id)" value="${savedUser}">
                    <input type="password" id="l-pass" class="fr-input" placeholder="Mật khẩu" value="${savedPass}">
                    
                    <label class="fr-checkbox-wrapper">
                        <input type="checkbox" id="l-remember" ${isChecked}> 
                        <span><i class="fa-solid fa-bookmark" style="color:#fbc2eb;"></i> Ghi nhớ đăng nhập</span>
                    </label>

                    <button class="fr-btn" onclick="doLogin()"><i class="fa-solid fa-right-to-bracket"></i> Bắt đầu ngay</button>
                </div>

                <div id="form-register" style="display: none;">
                    <input type="text" id="r-fullname" class="fr-input" placeholder="Họ và Tên (VD: Nguyễn Văn A)">
                    <input type="text" id="r-user" class="fr-input" placeholder="Tên người dùng định danh (@id)">
                    <input type="password" id="r-pass" class="fr-input" placeholder="Mật khẩu bảo mật">
                    
                    <div style="display: flex; gap: 10px;">
                        <input type="date" id="r-dob" class="fr-input" style="flex: 1;" title="Ngày sinh">
                        <select id="r-gender" class="fr-input" style="flex: 1; cursor: pointer;">
                            <option value="" disabled selected>Giới tính</option>
                            <option value="Nam">Nam</option><option value="Nữ">Nữ</option><option value="Khác">Khác</option>
                        </select>
                    </div>

                    <button class="fr-btn" onclick="doRegister()"><i class="fa-solid fa-user-plus"></i> Tạo tài khoản</button>
                </div>
                
                <div id="auth-msg" style="text-align: center; margin-top: 15px; font-weight: 600; font-size: 14px; min-height: 20px;"></div>
            </div>
        </div>
    `;
}

window.switchTab = function(type) {
    const isLogin = type === 'login';
    document.getElementById('tab-login').style.color = isLogin ? '#a18cd1' : '#b2bec3';
    document.getElementById('tab-login').style.borderBottom = isLogin ? '3px solid #a18cd1' : 'none';
    
    document.getElementById('tab-register').style.color = !isLogin ? '#a18cd1' : '#b2bec3';
    document.getElementById('tab-register').style.borderBottom = !isLogin ? '3px solid #a18cd1' : 'none';
    
    document.getElementById('form-login').style.display = isLogin ? 'block' : 'none';
    document.getElementById('form-register').style.display = !isLogin ? 'block' : 'none';
    document.getElementById('auth-msg').innerText = '';
}

window.doLogin = async function() {
    const username = document.getElementById('l-user').value.trim();
    const password = document.getElementById('l-pass').value.trim();
    const remember = document.getElementById('l-remember').checked;
    const msg = document.getElementById('auth-msg');

    if(!username || !password) { msg.style.color = "#d63031"; msg.innerText = "Cậu quên điền thông tin kìa!"; return; }
    msg.style.color = "#0984e3"; msg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang mở cửa...';
    
    const res = await askPython('login', { username, password });
    if (res.result_status === 'success') {
        currentLoggedUser = res.data; 
        
        if(remember) {
            localStorage.setItem('fr_saved_user', username);
            localStorage.setItem('fr_saved_pass', password);
        } else {
            localStorage.removeItem('fr_saved_user');
            localStorage.removeItem('fr_saved_pass');
        }

        renderMainPage(document.getElementById('friendModal'));
    } else { msg.style.color = "#d63031"; msg.innerText = res.message; }
}

window.doRegister = async function() {
    const fullname = document.getElementById('r-fullname').value.trim();
    const username = document.getElementById('r-user').value.trim();
    const password = document.getElementById('r-pass').value.trim();
    const dob = document.getElementById('r-dob').value;
    const gender = document.getElementById('r-gender').value;
    const msg = document.getElementById('auth-msg');

    if(!fullname || !username || !password || !dob || !gender) { msg.style.color = "#d63031"; msg.innerText = "Điền đủ thông tin để tớ biết cậu là ai nhé!"; return; }
    msg.style.color = "#0984e3"; msg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang khởi tạo hồ sơ...';
    
    const res = await askPython('register', { fullname, username, password, dob, gender });
    if (res.result_status === 'success') {
        msg.style.color = "#00b894"; msg.innerText = res.message;
        setTimeout(() => switchTab('login'), 1500);
    } else { msg.style.color = "#d63031"; msg.innerText = res.message; }
}

// 🟢 TRANG CHÍNH CỘNG ĐỒNG 
window.renderMainPage = async function(modal) {
    let userAvatar = currentLoggedUser.gender === 'Nữ' ? '👩' : (currentLoggedUser.gender === 'Nam' ? '👨' : '👤');

    modal.innerHTML = `
        <div class="fr-modal-content" style="max-width: 550px; padding: 25px; display: flex; flex-direction: column; max-height: 90vh;">
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin: 0; color: #2d3436; font-weight: 800; font-size: 20px;">
                    <i class="fa-solid fa-earth-asia" style="color: #a18cd1;"></i> Khám Phá
                </h3>
                
                <div style="display: flex; gap: 8px; align-items: center;">
                    <button onclick="if(typeof openFriendList === 'function') openFriendList(); else alert('Chưa tải file chat.js');" 
                            style="background: #e8f5e9; color: #00b894; border: 1px solid #b9f6ca; padding: 6px 14px; border-radius: 20px; cursor: pointer; font-family: 'Nunito', sans-serif; font-weight: 800; display: flex; align-items: center; gap: 6px; transition: 0.2s; box-shadow: 0 2px 5px rgba(0,184,148,0.1);">
                        <i class="fa-solid fa-user-group"></i> Bạn bè
                    </button>
                    
                    <span class="fr-header-icon" title="Hộp thư Lời mời" onclick="openInbox()">
                        <i class="fa-solid fa-envelope" style="color: #ff7675;"></i>
                    </span>
                    <span class="fr-header-icon fr-close" onclick="document.getElementById('friendModal').remove()" title="Đóng">&times;</span>
                </div>
            </div>

            <div style="display: flex; align-items: center; background: linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%); padding: 15px 20px; border-radius: 16px; color: white; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(142, 197, 252, 0.4); position: relative;">
                <div style="font-size: 35px; margin-right: 15px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));">${userAvatar}</div>
                <div>
                    <h4 style="margin: 0; font-size: 18px; font-weight: 800;">${currentLoggedUser.fullname}</h4>
                    <p style="margin: 0; font-size: 13px; opacity: 0.9;"><i class="fa-solid fa-at"></i>${currentLoggedUser.username}</p>
                </div>
                
                <button onclick="if(typeof openProfile === 'function') openProfile(); else alert('Chưa tải file profile.js');"
                        title="Sửa hồ sơ & Quyền riêng tư"
                        style="position: absolute; right: 20px; background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.5); width: 42px; height: 42px; border-radius: 50%; color: white; cursor: pointer; backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; font-size: 16px; transition: 0.3s;">
                    <i class="fa-solid fa-user-pen"></i>
                </button>
            </div>
            
            <div style="position: relative; margin-bottom: 20px;">
                <i class="fa-solid fa-magnifying-glass" style="position: absolute; left: 18px; top: 16px; color: #b2bec3;"></i>
                <input type="text" id="search-user" class="fr-input" placeholder="Tìm kiếm tên người dùng..." oninput="filterUsers(this.value)" style="padding-left: 45px; margin-bottom: 0;">
            </div>
            
            <div id="users-list" style="flex: 1; overflow-y: auto; padding-right: 5px;">
                <div style="text-align: center; color: #b2bec3; margin-top: 40px;">
                    <i class="fa-solid fa-compass fa-spin" style="font-size: 30px; margin-bottom: 10px;"></i><br>
                    Đang quét sóng vệ tinh tìm bạn bè... 
                </div>
            </div>
        </div>
    `;

    const res = await askPython('get_users', { current_user: currentLoggedUser.username });
    if (res.result_status === 'success') {
        allUsersData = res.data;
        displayUsers(allUsersData);
    }
}

window.displayUsers = function(list) {
    const listDiv = document.getElementById('users-list');
    listDiv.innerHTML = '';
    if(list.length === 0) { listDiv.innerHTML = '<div style="text-align:center; color:#b2bec3; margin-top: 30px;"><i class="fa-solid fa-ghost" style="font-size: 30px; margin-bottom:10px;"></i><br>Trống vắng quá, không tìm thấy ai!</div>'; return; }

    list.forEach(u => {
        // Fallback xử lý Icon Avatar khi người dùng ẩn giới tính
        let avatarIcon = '👤';
        if (!u.gender || u.gender.includes('Riêng tư')) avatarIcon = '👤';
        else if (u.gender === 'Nữ') avatarIcon = '👩';
        else if (u.gender === 'Nam') avatarIcon = '👨';

        let btnHTML = '';
        if (u.relation === 'thành công') {
            btnHTML = `<button class="fr-action-btn btn-friend"><i class="fa-solid fa-check-double"></i> Đã kết bạn</button>`;
        } else if (u.relation === 'chưa thành công') {
            let text = u.rel_type === 'sent' ? 'Đã gửi lời mời' : 'Đang chờ bạn duyệt';
            btnHTML = `<button class="fr-action-btn btn-pending"><i class="fa-solid fa-clock-rotate-left"></i> ${text}</button>`;
        } else {
            btnHTML = `<button class="fr-action-btn btn-add" onclick="sendReq('${u.username}')"><i class="fa-solid fa-user-plus"></i> Kết bạn ngay</button>`;
        }

        listDiv.innerHTML += `
            <div class="fr-card">
                <div class="fr-avatar">${avatarIcon}</div>
                <div class="fr-info">
                    <h4>${u.fullname} <span style="font-weight: 600; color: #a18cd1; font-size:12px;">(@${u.username})</span></h4>
                    <p><i class="fa-solid fa-cake-candles" style="color:#fbc2eb;"></i> ${u.dob} &nbsp;|&nbsp; <i class="fa-solid fa-venus-mars" style="color:#74b9ff;"></i> ${u.gender}</p>
                </div>
                ${btnHTML}
            </div>
        `;
    });
}

window.filterUsers = function(keyword) {
    keyword = keyword.toLowerCase();
    const filtered = allUsersData.filter(u => u.username.toLowerCase().includes(keyword) || u.fullname.toLowerCase().includes(keyword));
    displayUsers(filtered);
}

window.sendReq = async function(targetUser) {
    const res = await askPython('send_request', { from_user: currentLoggedUser.username, to_user: targetUser });
    if (res.result_status === 'success') renderMainPage(document.getElementById('friendModal')); 
}

// 🟢 KHU VỰC HỘP THƯ
window.openInbox = async function() {
    const modal = document.getElementById('friendModal');
    
    modal.innerHTML = `
        <div class="fr-modal-content" style="max-width: 500px; padding: 25px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f8fafc; padding-bottom: 15px; margin-bottom: 20px;">
                <div style="display: flex; gap: 12px; align-items: center;">
                    <span class="fr-header-icon" onclick="renderMainPage(document.getElementById('friendModal'))" title="Trở về"><i class="fa-solid fa-arrow-left"></i></span>
                    <h3 style="margin: 0; color: #ff7675; font-size: 18px;"><i class="fa-solid fa-envelope-open-text"></i> Hộp Thư</h3>
                </div>
                <span class="fr-header-icon fr-close" onclick="document.getElementById('friendModal').remove()" title="Đóng">&times;</span>
            </div>
            <div style="text-align: center; color: #b2bec3; margin: 60px 0;">
                <i class="fa-solid fa-envelopes-bulk fa-bounce" style="font-size: 35px; margin-bottom: 15px;"></i><br>
                Đang kiểm tra bưu kiện...
            </div>
        </div>
    `;
    
    const res = await askPython('get_requests', { current_user: currentLoggedUser.username });
    if (res.result_status === 'success') {
        const reqs = res.data;
        let html = `
            <div class="fr-modal-content" style="max-width: 500px; padding: 25px; display: flex; flex-direction: column; max-height: 90vh;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f8fafc; padding-bottom: 15px; margin-bottom: 20px;">
                    <div style="display: flex; gap: 12px; align-items: center;">
                        <span class="fr-header-icon" onclick="renderMainPage(document.getElementById('friendModal'))" title="Trở về"><i class="fa-solid fa-arrow-left"></i></span>
                        <h3 style="margin: 0; color: #ff7675; font-size: 18px;"><i class="fa-solid fa-envelope-open-text"></i> Lời mời kết bạn <span style="background:#ff7675; color:white; padding:2px 8px; border-radius:10px; font-size:12px;">${reqs.length}</span></h3>
                    </div>
                    <span class="fr-header-icon fr-close" onclick="document.getElementById('friendModal').remove()" title="Đóng">&times;</span>
                </div>
                <div style="flex: 1; overflow-y: auto; padding-right: 5px;">
        `;

        if (reqs.length === 0) {
            html += '<div style="text-align:center; padding: 40px 0;"><i class="fa-solid fa-box-open" style="font-size: 45px; color: #dfe6e9; margin-bottom: 15px;"></i><br><span style="color:#b2bec3;">Hòm thư trống rỗng!</span></div>';
        } else {
            reqs.forEach(r => {
                let avatarIcon = r.gender === 'Nữ' ? '👩' : (r.gender === 'Nam' ? '👨' : '👤');
                html += `
                    <div class="fr-card" style="background: #fff0f5; border-color: #ffb8b8;">
                        <div class="fr-avatar">${avatarIcon}</div>
                        <div class="fr-info">
                            <h4 style="color:#d63031;">${r.fullname}</h4>
                            <p>@${r.username}</p>
                        </div>
                        <div style="display: flex; gap: 8px;">
                            <button style="background: #00b894; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-weight: bold;" onclick="handleReq('${r.username}', 'accept')"><i class="fa-solid fa-check"></i> Chấp nhận</button>
                            <button style="background: #ff7675; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-weight: bold;" onclick="handleReq('${r.username}', 'decline')"><i class="fa-solid fa-xmark"></i> Xóa</button>
                        </div>
                    </div>
                `;
            });
        }
        html += `</div></div>`;
        modal.innerHTML = html; 
    }
}

window.handleReq = async function(senderUser, action) {
    const res = await askPython('handle_request', { current_user: currentLoggedUser.username, target_user: senderUser, action: action });
    if (res.result_status === 'success') openInbox(); 
}