// js/script.js
import { request } from './api.js';

const resultsDiv = document.getElementById("results");
const paginationDiv = document.getElementById("pagination");
const searchButton = document.querySelector(".search-box button");
const searchInput = document.getElementById("searchInput");
const typeSelect = document.getElementById("typeSelect");

// 페이지 로드 시 검색어 없이 바로 전체 목록을 불러옵니다.
window.onload = () => searchItems(0);

// 검색 버튼 클릭 또는 엔터 키 입력 시 검색 실행
searchButton.onclick = () => searchItems(0);
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') searchItems(0);
});

/**
 * 가격을 원화 형식으로 포맷팅하는 함수
 * @param {number} price - 가격
 * @returns {string} 1,000원 형태의 문자열
 */
const formatPrice = (price) => price.toLocaleString("ko-KR") + "원";

/**
 * 날짜 문자열을 'YYYY-MM-DD HH:MM:SS' 형식으로 포맷팅하는 함수
 * @param {string} dateString - ISO 형식의 날짜 문자열
 * @returns {string} 포맷팅된 날짜 문자열
 */
const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // toLocaleString('sv-SE')는 'YYYY-MM-DD HH:MM:SS' 형식을 만들어줍니다.
    return date.toLocaleString('sv-SE');
};

/**
 * 상품 목록을 받아와 화면에 HTML로 그려주는 함수
 * @param {Array} items - 상품 객체 배열
 */
function renderItems(items) {
    resultsDiv.innerHTML = "";
    if (!items || items.length === 0) {
        resultsDiv.innerHTML = '<p>표시할 상품이 없습니다.</p>';
        return;
    }

    items.forEach(item => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "item";

        // 👇 버튼 태그를 추가합니다.
        itemDiv.innerHTML = `
            <h3>${item.name}</h3>
            <p class="price">${formatPrice(item.price)}</p>
            <p class="type">타입: ${item.type}</p>
            <p class="etc" title="${item.etc}">${item.etc}</p>
            <p class="date-info">등록일: ${formatDate(item.created_at)}</p>
            <button onclick="location.href='payment.html?itemId=${item.id}'">구매하기</button>
        `;
        resultsDiv.appendChild(itemDiv);
    });
}

/**
 * 동적 페이지네이션 버튼을 그려주는 함수
 * @param {number} totalPages - 전체 페이지 수
 * @param {number} currentPage - 현재 페이지 번호 (0부터 시작)
 */
function renderPagination(totalPages, currentPage) {
    paginationDiv.innerHTML = ""; // 이전 페이지네이션 버튼 삭제

    // 한 번에 보여줄 페이지 버튼의 수 (예: 5개)
    const pageRangeDisplayed = 5;

    // "이전" 버튼 생성
    const prevButton = document.createElement('button');
    prevButton.textContent = '이전';
    prevButton.onclick = () => searchItems(currentPage - 1);
    if (currentPage === 0) {
        prevButton.disabled = true; // 첫 페이지일 경우 비활성화
    }
    paginationDiv.appendChild(prevButton);

    // 페이지 번호 버튼 그룹 계산
    let startPage = Math.max(0, currentPage - Math.floor(pageRangeDisplayed / 2));
    let endPage = Math.min(totalPages - 1, startPage + pageRangeDisplayed - 1);

    // 끝 페이지 기준으로 시작 페이지 재조정 (항상 pageRangeDisplayed 개수 유지)
    if (endPage - startPage + 1 < pageRangeDisplayed) {
        startPage = Math.max(0, endPage - pageRangeDisplayed + 1);
    }
    
    // 첫 페이지로 가는 버튼과 '...'
    if (startPage > 0) {
        const firstPageButton = document.createElement('button');
        firstPageButton.textContent = '1';
        firstPageButton.onclick = () => searchItems(0);
        paginationDiv.appendChild(firstPageButton);
        if (startPage > 1) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            paginationDiv.appendChild(ellipsis);
        }
    }

    // 계산된 페이지 번호 버튼들 생성
    for (let i = startPage; i <= endPage; i++) {
        const pageButton = document.createElement("button");
        pageButton.textContent = i + 1;
        pageButton.onclick = () => searchItems(i);

        if (i === currentPage) {
            pageButton.disabled = true;
            pageButton.style.fontWeight = 'bold'; // 현재 페이지 강조
        }
        
        paginationDiv.appendChild(pageButton);
    }

    // 마지막 페이지로 가는 버튼과 '...'
    if (endPage < totalPages - 1) {
        if (endPage < totalPages - 2) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            paginationDiv.appendChild(ellipsis);
        }
        const lastPageButton = document.createElement('button');
        lastPageButton.textContent = totalPages;
        lastPageButton.onclick = () => searchItems(totalPages - 1);
        paginationDiv.appendChild(lastPageButton);
    }

    // "다음" 버튼 생성
    const nextButton = document.createElement('button');
    nextButton.textContent = '다음';
    nextButton.onclick = () => searchItems(currentPage + 1);
    if (currentPage === totalPages - 1) {
        nextButton.disabled = true; // 마지막 페이지일 경우 비활성화
    }
    paginationDiv.appendChild(nextButton);
}

/**
 * 서버에 상품 검색을 요청하고 결과를 화면에 표시하는 메인 함수
 * @param {number} [page=0] - 요청할 페이지 번호
 */
// js/script.js

async function searchItems(page = 0) {
    const keyword = searchInput.value.trim();
    const type = document.getElementById("typeSelect").value;

    // '검색어 없는 전체 검색'을 위한 분기 처리
    let endpoint = '';

    if (keyword) {
        // 검색어가 있을 경우: PathVariable 형식으로 주소 생성
        // 예: /item/search/초코파이?type=FOOD&page=0
        endpoint = `/item/search/${encodeURIComponent(keyword)}?type=${type}&page=${page}`;
    } else {
        // 검색어가 없을 경우: PathVariable을 채울 수 없으므로,
        // 전체 목록을 가져오는 다른 API를 호출하거나, 사용자에게 검색어 입력을 요청해야 합니다.
        // 여기서는 간단하게 검색어 입력을 요청하는 것으로 되돌립니다.
        resultsDiv.innerHTML = "<p>검색어를 입력해주세요.</p>";
        paginationDiv.innerHTML = "";
        return; // 함수를 여기서 종료
    }

    try {
        const data = await request(endpoint);
        
        if (!data.content || data.content.length === 0) {
            resultsDiv.innerHTML = "<p>검색 결과가 없습니다.</p>";
            paginationDiv.innerHTML = "";
            return;
        }

        renderItems(data.content);
        
        const currentPage = data.pageable?.pageNumber ?? data.number;
        renderPagination(data.totalPages, currentPage);

    } catch (error) {
        resultsDiv.innerHTML = `<p>검색 중 오류가 발생했습니다: ${error.message}</p>`;
        paginationDiv.innerHTML = "";
    }
}