// js/signup.js
import { request } from './api.js';

const signupForm = document.getElementById('signupForm');
const idInput = document.getElementById('username');
const nameInput = document.getElementById('nickname');
const messageDiv = document.getElementById('message');

// 아이디 입력란에서 포커스가 벗어날 때 중복 확인
idInput.addEventListener('blur', async () => {
    const id = idInput.value.trim();
    if (!id) return;
    try {
        const isTaken = await request(`/user/check-id?id=${encodeURIComponent(id)}`);
        if (isTaken) {
            messageDiv.style.color = 'red';
            messageDiv.textContent = '이미 사용 중인 아이디입니다.';
        } else {
            messageDiv.textContent = '';
        }
    } catch (error) {
        console.error('ID 중복 확인 실패:', error);
    }
});

// 닉네임 입력란에서 포커스가 벗어날 때 중복 확인
nameInput.addEventListener('blur', async () => {
    const name = nameInput.value.trim();
    if (!name) return;
    try {
        const isTaken = await request(`/user/check-name?name=${encodeURIComponent(name)}`);
        if (isTaken) {
            messageDiv.style.color = 'red';
            messageDiv.textContent = '이미 사용 중인 닉네임입니다.';
        } else {
            messageDiv.textContent = '';
        }
    } catch (error) {
        console.error('닉네임 중복 확인 실패:', error);
    }
});

// 회원가입 폼 제출
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    messageDiv.textContent = ''; // 이전 메시지 초기화

    const id = idInput.value.trim();
    const name = nameInput.value.trim();
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;

    if (password !== passwordConfirm) {
        messageDiv.style.color = 'red';
        messageDiv.textContent = '비밀번호가 일치하지 않습니다.';
        return;
    }

    // 백엔드가 기대하는 키 이름(userId)에 맞춰서 데이터를 구성합니다.
    const requestBody = { userId: id, name, password };

    // (디버깅용) 전송 직전 데이터를 콘솔에서 마지막으로 확인
    console.log("서버로 전송할 최종 데이터:", JSON.stringify(requestBody, null, 2));
    
    try {
        await request('/user/register', {
            method: 'POST',
            body: JSON.stringify(requestBody) // 수정된 객체를 전송
        });

        messageDiv.style.color = 'green';
        messageDiv.textContent = '회원가입 완료! 로그인 페이지로 이동합니다.';
        setTimeout(() => window.location.href = 'login.html', 1500);

    } catch (error) {
        messageDiv.style.color = 'red';
        messageDiv.textContent = `회원가입 실패: ${error.message}`;
    }
});