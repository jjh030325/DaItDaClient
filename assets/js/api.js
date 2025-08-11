// js/api.js

const API_BASE_URL = 'http://localhost:8080';

export async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    // 이 부분이 중요합니다. 모든 요청에 기본 헤더를 설정합니다.
    const headers = {
        'Content-Type': 'application/json', // 이 줄이 모든 요청 데이터에 'JSON 명찰'을 붙여줍니다.
        ...options.headers,
    };

    // 로컬 스토리지에서 토큰을 가져와 헤더에 추가
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const config = {
        ...options,
        headers, // 설정된 헤더를 요청에 포함시킵니다.
    };

    try {
        const response = await fetch(url, config);
        const contentType = response.headers.get("content-type");

        if (!response.ok) {
            let errorMessage;
            if (contentType && contentType.includes("application/json")) {
                const errorData = await response.json();
                errorMessage = errorData.message || JSON.stringify(errorData);
            } else {
                errorMessage = await response.text();
            }
            throw new Error(errorMessage);
        }

        if (contentType && contentType.includes("application/json")) {
            return response.json();
        } else {
            return response.text();
        }

    } catch (error) {
        console.error('API 요청 오류:', error);
        throw error;
    }
}