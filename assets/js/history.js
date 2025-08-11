import { request } from './api.js';

const historyListDiv = document.getElementById('history-list');
const paginationDiv = document.getElementById('pagination'); // 페이지네이션 컨테이너

const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('sv-SE');
};

/**
 * 구매 내역 목록을 받아와 화면에 HTML로 그려주는 함수
 * @param {Array} historyItems - 구매 내역 객체 배열
 */
function renderHistory(historyItems) {
    historyListDiv.innerHTML = "";
    if (!historyItems || historyItems.length === 0) {
        historyListDiv.innerHTML = '<p>구매 내역이 없습니다.</p>';
        return;
    }
    historyItems.forEach(item => {
        const historyItemDiv = document.createElement('div');
        historyItemDiv.className = 'history-item item';
        historyItemDiv.innerHTML = `
            <h4>상품명: ${item.item.name}</h4>
            <p>상품 가격: ${item.price.toLocaleString()}원</p>
            <p>구매 수량: ${item.quantity}개</p>
            <p>총 결제 금액: ${item.total_price.toLocaleString()}원</p>
            <p class="date-info">구매 일시: ${formatDate(item.purchased_at)}</p>
        `;
        historyListDiv.appendChild(historyItemDiv);
    });
}

/**
 * 페이지네이션 버튼을 그려주는 함수
 * @param {number} totalPages - 전체 페이지 수
 * @param {number} currentPage - 현재 페이지 번호 (0부터 시작)
 */
function renderPagination(totalPages, currentPage) {
    paginationDiv.innerHTML = "";
    // 이 함수는 search.html의 것과 거의 동일합니다.
    // 필요시 동적 페이지네이션 로직을 여기에 그대로 붙여넣으시면 됩니다.
    for (let i = 0; i < totalPages; i++) {
        const pageButton = document.createElement("button");
        pageButton.textContent = i + 1;
        pageButton.onclick = () => loadPurchaseHistory(i);
        if (i === currentPage) {
            pageButton.disabled = true;
        }
        paginationDiv.appendChild(pageButton);
    }
}

/**
 * 서버에서 특정 페이지의 구매 내역 데이터를 가져와 화면에 렌더링하는 메인 함수
 * @param {number} [page=0] - 요청할 페이지 번호
 */
async function loadPurchaseHistory(page = 0) {
    try {
        // 👇 컨트롤러에 맞게 API 경로와 파라미터를 수정합니다.
        const endpoint = `/orderHistory/List?page=${page}`;
        const data = await request(endpoint); 

        if (!data || !data.content) {
            historyListDiv.innerHTML = '<p>구매 내역이 없습니다.</p>';
            return;
        }

        // 받아온 데이터의 content 부분을 사용해 내역을 그립니다.
        renderHistory(data.content);
        
        // 페이지네이션을 그립니다.
        renderPagination(data.totalPages, data.number);

    } catch (error) {
        historyListDiv.innerHTML = `<p>내역을 불러오는 중 오류가 발생했습니다: ${error.message}</p>`;
    }
}

// 페이지가 열리면 첫 페이지의 구매 내역을 바로 로딩합니다.
loadPurchaseHistory(0);