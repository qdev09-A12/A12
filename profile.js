// ==========================================
// [File: profile.js] - QUẢN LÝ HỒ SƠ & RIÊNG TƯ
// BẢN HOÀN CHỈNH - ĐÃ FIX LỖI LƯU TRẠNG THÁI RIÊNG TƯ
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  const style = document.createElement("style");
  style.innerHTML = `
        .prof-avatar-large {
            width: 90px; height: 90px; border-radius: 50%;
            background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
            display: flex; align-items: center; justify-content: center;
            font-size: 45px; border: 4px solid #fff;
            box-shadow: 0 8px 20px rgba(161,140,209,0.4);
            margin: 0 auto 15px auto;
        }
        .prof-toggle-wrapper {
            display: flex; justify-content: space-between; align-items: center;
            background: #fff0f5; padding: 15px 20px; border-radius: 12px;
            border: 1px dashed #ffb8b8; margin-bottom: 20px;
        }
        /* Công tắc gạt (Toggle Switch) */
        .switch { position: relative; display: inline-block; width: 46px; height: 24px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 34px; }
        .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
        input:checked + .slider { background-color: #ff7675; }
        input:checked + .slider:before { transform: translateX(22px); }
        
        /* CSS cho ô input bị khóa */
        .input-locked {
            background-color: #f1f2f6 !important;
            color: #a4b0be !important;
            cursor: not-allowed !important;
            border-color: #dfe6e9 !important;
        }
    `;
  document.head.appendChild(style);
});

window.openProfile = function () {
  const modal = document.getElementById("friendModal");
  const u = currentLoggedUser;
  let avatarIcon = u.gender === "Nữ" ? "👩" : u.gender === "Nam" ? "👨" : "👤";

  // Đọc chính xác trạng thái từ Python trả về
  let isPriv =
    u.is_private === true || u.is_private === "true" ? "checked" : "";

  modal.innerHTML = `
        <div class="fr-modal-content" style="max-width: 450px; padding: 0; overflow: hidden; display: flex; flex-direction: column; max-height: 90vh;">
            <div style="padding: 20px; background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%); border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                <span class="fr-header-icon" onclick="renderMainPage(document.getElementById('friendModal'))" title="Quay lại"><i class="fa-solid fa-arrow-left"></i></span>
                <h3 style="margin: 0; color: #2d3436; font-weight: 800;"><i class="fa-solid fa-user-pen" style="color:#a18cd1;"></i> Hồ Sơ Của Tôi</h3>
                <span class="fr-header-icon fr-close" onclick="document.getElementById('friendModal').remove()" title="Đóng">&times;</span>
            </div>

            <div style="padding: 25px; overflow-y: auto; flex: 1;">
                <div style="text-align: center;">
                    <div class="prof-avatar-large">${avatarIcon}</div>
                    <h3 style="margin: 0 0 5px 0; color: #2d3436; font-size: 22px; font-weight: 800;">${u.fullname}</h3>
                    <p style="margin: 0 0 20px 0; color: #a4b0be; font-weight: 600;">@${u.username}</p>
                </div>

                <div class="prof-toggle-wrapper">
                    <div>
                        <h4 style="margin: 0; color: #d63031; font-size: 15px; font-weight: 800;">Chế độ Riêng tư</h4>
                        <span style="font-size: 11px; color: #ff7675; font-weight: 600;">Ẩn Tên, Ngày sinh, Giới tính ở Sảnh</span>
                    </div>
                    <label class="switch">
                        <input type="checkbox" id="p-privacy" ${isPriv}>
                        <span class="slider"></span>
                    </label>
                </div>

                <div style="background: #f8fafc; padding: 20px; border-radius: 16px; border: 1px solid #eef0f5;">
                    <label style="font-size: 12px; font-weight: 800; color: #636e72; margin-bottom: 5px; display: block;">Họ và Tên</label>
                    <input type="text" id="p-fullname" class="fr-input" value="${u.fullname}">

                    <label style="font-size: 12px; font-weight: 800; color: #636e72; margin-bottom: 5px; display: block;">Tên đăng nhập (ID) <i class="fa-solid fa-lock" style="color:#ff7675; margin-left:5px;" title="Không thể thay đổi"></i></label>
                    <input type="text" id="p-user" class="fr-input input-locked" value="${u.username}" disabled title="ID là định danh duy nhất, không thể thay đổi">

                    <label style="font-size: 12px; font-weight: 800; color: #636e72; margin-bottom: 5px; display: block;">Mật khẩu</label>
                    <input type="password" id="p-pass" class="fr-input" value="${u.password}">

                    <div style="display: flex; gap: 10px;">
                        <div style="flex: 1;">
                            <label style="font-size: 12px; font-weight: 800; color: #636e72; margin-bottom: 5px; display: block;">Ngày sinh</label>
                            <input type="date" id="p-dob" class="fr-input" value="${u.dob}">
                        </div>
                        <div style="flex: 1;">
                            <label style="font-size: 12px; font-weight: 800; color: #636e72; margin-bottom: 5px; display: block;">Giới tính</label>
                            <select id="p-gender" class="fr-input" style="cursor: pointer;">
                                <option value="Nam" ${u.gender === "Nam" ? "selected" : ""}>Nam</option>
                                <option value="Nữ" ${u.gender === "Nữ" ? "selected" : ""}>Nữ</option>
                                <option value="Khác" ${u.gender === "Khác" ? "selected" : ""}>Khác</option>
                            </select>
                        </div>
                    </div>

                    <button id="btn-save-prof" class="fr-btn" style="margin-top: 10px;" onclick="saveProfile()">Lưu Thông Tin</button>
                </div>
            </div>
        </div>
    `;
};

window.saveProfile = async function () {
  const fullname = document.getElementById("p-fullname").value.trim();
  const username = currentLoggedUser.username; // Ép lấy ID cũ
  const password = document.getElementById("p-pass").value.trim();
  const dob = document.getElementById("p-dob").value;
  const gender = document.getElementById("p-gender").value;

  // 🟢 ÉP THÀNH CHUỖI CHỮ "true" HOẶC "false" ĐỂ FIREBASE KHÔNG DÁM BỎ QUA
  const is_private_val = document.getElementById("p-privacy").checked
    ? "true"
    : "false";

  if (!fullname || !password || !dob) {
    alert("Quân nhớ điền đủ thông tin nhé!");
    return;
  }

  const btn = document.getElementById("btn-save-prof");
  const originalText = btn.innerHTML;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';
  btn.disabled = true;

  // Gửi thẳng data lên Python
  const res = await askPython("update_profile", {
    old_username: username,
    new_data: {
      fullname: fullname,
      username: username,
      password: password,
      dob: dob,
      gender: gender,
      is_private: is_private_val, // Truyền dữ liệu siêu an toàn
    },
  });

  btn.innerHTML = originalText;
  btn.disabled = false;

  if (res.result_status === "success") {
    currentLoggedUser = res.data;

    if (localStorage.getItem("fr_saved_user")) {
      localStorage.setItem("fr_saved_pass", password); // Chỉ cập nhật mật khẩu mới (nếu có đổi)
    }

    alert(res.message);
    openProfile(); // Tải lại để cập nhật trạng thái nút gạt
  } else {
    alert(res.message);
  }
};
