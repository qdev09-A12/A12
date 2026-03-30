// ==========================================
// File: api.js - Tài liệu hướng dẫn API
// ==========================================

function openApiSettings() {
    toggleSidebar(); // Đóng thanh menu bên trái lại

    let modal = document.getElementById('apiModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'custom-modal overlay';
        modal.id = 'apiModal';
        document.body.appendChild(modal);
    }

    // Soạn nội dung HTML chứa các đoạn code y hệt trong ảnh
    let html = `
        <div class="modal-content" style="max-width: 650px; padding: 30px;">
            <span class="close-btn" onclick="closeModal('apiModal')">&times;</span>
            <h3 style="color: #00c6ff; margin-top:0; text-align: center; font-size: 24px;">
                <i class="fa-solid fa-code"></i> Tài Liệu API <i class="fa-solid fa-code"></i>
            </h3>
            
            <div style="max-height: 60vh; overflow-y: auto; padding-right: 10px;">
                
                <div class="api-title">Cài đặt thư viện (NPM)</div>
                <div class="api-code-block">
                    npm install @heyputer/puter.js
                </div>

                <div class="api-title">Sử dụng trên Trình duyệt (Browser)</div>
                <div class="api-code-block"><pre style="margin:0;"><span class="api-keyword">import</span> { puter } <span class="api-keyword">from</span> <span class="api-string">"@heyputer/puter.js"</span>;

<span class="api-comment">// Example: Use AI to answer a question</span>
puter.ai.<span class="api-func">chat</span>(<span class="api-string">\`Why did the chicken cross the road?\`</span>).<span class="api-func">then</span>(console.log);</pre></div>

                <div class="api-title">Sử dụng trên Node.js</div>
                <p class="api-desc">Khởi tạo Puter.js với Auth Token của cậu bằng hàm <code>init</code>:</p>
                <div class="api-code-block"><pre style="margin:0;"><span class="api-keyword">import</span> { init } <span class="api-keyword">from</span> <span class="api-string">"@heyputer/puter.js/src/init.cjs"</span>;
<span class="api-keyword">const</span> puter = <span class="api-func">init</span>(process.env.puterAuthToken);

<span class="api-comment">// Example: Use AI to answer a question</span>
puter.ai.<span class="api-func">chat</span>(<span class="api-string">"What color was Napoleon's white horse?"</span>).<span class="api-func">then</span>(console.log);</pre></div>

                <p class="api-desc" style="margin-top: 20px;">Nếu môi trường của cậu có trình duyệt, cậu có thể lấy token qua đăng nhập trực tiếp:</p>
                <div class="api-code-block"><pre style="margin:0;"><span class="api-keyword">import</span> { init, getAuthToken } <span class="api-keyword">from</span> <span class="api-string">"@heyputer/puter.js/src/init.cjs"</span>;

<span class="api-keyword">const</span> authToken = <span class="api-keyword">await</span> <span class="api-func">getAuthToken</span>(); <span class="api-comment">// performs browser based auth</span>
<span class="api-keyword">const</span> puter = <span class="api-func">init</span>(authToken);</pre></div>

            </div>
        </div>
    `;
    modal.innerHTML = html;
}