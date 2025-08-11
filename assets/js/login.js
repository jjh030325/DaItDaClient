// js/login.js
import { request } from './api.js';

const loginForm = document.getElementById('loginForm');
const messageDiv = document.getElementById('message');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userId = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
        const data = await request('/user/login', {
            method: 'POST',
            body: JSON.stringify({ userId, password })
        });

        if (data && data.token) {
            localStorage.setItem('authToken', data.token);
            messageDiv.style.color = 'green';
            messageDiv.textContent = '로그인 성공! 메인 페이지로 이동합니다.';
            setTimeout(() => window.location.href = 'index.html', 1500);
        } else {
            // 이 경우는 거의 없지만, 방어 코드
            messageDiv.style.color = 'red';
            messageDiv.textContent = '로그인 실패: 서버로부터 토큰을 받지 못했습니다.';
        }
    } catch (error) {
        messageDiv.style.color = 'red';
        messageDiv.textContent = `로그인 실패: ${error.message}`;
    }
});