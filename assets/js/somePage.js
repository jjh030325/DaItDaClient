import { request } from './api.js';

async function loadData() {
    const result = await request('/api/some-endpoint');

    // 결과값의 타입(type)을 확인하는 로직이 필요
    if (typeof result === 'object' && result !== null) {
        // 결과가 JSON 객체일 때의 처리
        console.log("JSON 응답:", result.message);
    } else {
        // 결과가 문자열(TEXT)일 때의 처리
        console.log("TEXT 응답:", result);
    }
}