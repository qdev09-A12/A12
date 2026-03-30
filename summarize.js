// File: summarize.js
window.isWaitingForSummary = false;

// Kích hoạt khi bấm nút "Tóm tắt văn bản"
function startSummarize() {
    window.isWaitingForSummary = true;
    
    const msg = "Hãy gửi văn bản cậu muốn tóm tắt nhé! Tớ sẽ hóa thân thành chuyên gia, đọc thật kỹ và đúc kết lại một cách ngắn gọn, dễ hiểu nhất cho cậu! 📝✨";
    
    // Tận dụng hàm in chữ có sẵn trong script.js
    const elements = addMessage('bot', msg, true);
    typeWriter(msg, elements, 5);
    
    // Lưu lịch sử
    history.push({ role: 'assistant', content: msg });
    localStorage.setItem("chatHistory", JSON.stringify(history));
}

// Xử lý đoạn văn bản người dùng gửi lên
async function handleSummaryInput(text) {
    // 1. Đưa bot thoát khỏi chế độ chuyên gia tóm tắt ngay lập tức
    window.isWaitingForSummary = false; 

    // 2. In tin nhắn của người dùng lên màn hình
    addMessage('user', text);
    history.push({ role: 'user', content: text });
    localStorage.setItem("chatHistory", JSON.stringify(history));

    const statusEl = document.getElementById('status');
    if (statusEl) statusEl.textContent = 'Đang phân tích và tóm tắt...';

    // 3. 🟢 KÍCH HOẠT HIỆU ỨNG QUYẾT TÂM TÓM TẮT CHO NHÂN VẬT AI MỚI
    if (typeof window.startFaceSummarizing === "function") {
        window.startFaceSummarizing();
    }

    // 4. Lệnh Prompt siêu cấp để ép AI trình bày đẹp mắt
    const prompt = `Bạn là một chuyên gia phân tích và tóm tắt dữ liệu cực kỳ giỏi.
    Nhiệm vụ của bạn là đọc đoạn văn bản người dùng cung cấp và TÓM TẮT nó lại.
    
    YÊU CẦU ĐỊNH DẠNG (Bắt buộc phải tuân theo để giao diện đẹp mắt):
    - Trình bày cấu trúc rõ ràng, hiện đại.
    - Chia làm 3 phần chính nếu phù hợp: 🎯 Ý CHÍNH, 📝 CHI TIẾT QUAN TRỌNG, và 💡 TỔNG KẾT/BÀI HỌC.
    - Bắt buộc dùng Bullet Points (dấu gạch đầu dòng hoặc emoji) để liệt kê, tuyệt đối không viết thành những đoạn văn dài lê thê.
    - Luôn xưng "tớ" và gọi người dùng là "cậu" thật thân thiện.
    - Làm nổi bật (in đậm) các từ khóa quan trọng.

    Văn bản cần tóm tắt:
    """${text}"""`;

    try {
        // Lấy model (Nếu có lỗi không tìm thấy thẻ modelSelect thì dùng mặc định)
        const modelSelect = document.getElementById('modelSelect');
        const model = modelSelect ? modelSelect.value : 'gpt-5-nano';
        
        // Gọi API Puter
        const res = await puter.ai.chat(prompt, { model });
        let reply = res.text || res.message?.content || res.toString();

        // 🟢 Dừng hiệu ứng gõ phím/quyết tâm khi đã có kết quả
        if (typeof window.stopFaceTyping === "function") {
            window.stopFaceTyping();
        }

        // In kết quả ra màn hình với hiệu ứng TypeWriter
        const elements = addMessage('bot', reply, true);
        typeWriter(reply, elements, 5);
        
        // Cập nhật lịch sử
        history.push({ role: 'assistant', content: reply });
        localStorage.setItem("chatHistory", JSON.stringify(history));
        if (statusEl) statusEl.textContent = 'Đã tóm tắt xong';

    } catch (err) {
        console.error(err);
        
        // 🟢 Dừng hiệu ứng nếu gặp lỗi
        if (typeof window.stopFaceTyping === "function") {
            window.stopFaceTyping();
        }
        
        const errorMsg = "⚠️ Úi, tớ gặp chút lỗi kết nối khi cố gắng tóm tắt đoạn này rồi. Cậu thử gửi lại giúp tớ nhé!";
        const elements = addMessage('bot', errorMsg, true);
        typeWriter(errorMsg, elements, 5);
        if (statusEl) statusEl.textContent = 'Lỗi tóm tắt';
    }
}