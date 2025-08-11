import { request } from './api.js';

let currentItem = null;
let currentUserBalance = null; // 사용자의 잔액(숫자)을 직접 저장

const itemNameEl = document.getElementById('item-name');
const itemPriceEl = document.getElementById('item-price');
const userBalanceEl = document.getElementById('user-balance');
const quantityInput = document.getElementById('quantity');
const totalPriceEl = document.getElementById('total-price');
const purchaseButton = document.getElementById('purchase-button');
const messageDiv = document.getElementById('message');

/**
 * 페이지 로드 시 필요한 데이터를 초기화하는 함수
 */
async function initializePage() {
    // 1. URL에서 상품 ID 가져오기
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get('itemId');

    if (!itemId) {
        messageDiv.textContent = '잘못된 접근입니다. 상품 페이지에서 "구매하기"를 눌러주세요.';
        return;
    }

    try {
        // 2. 상품 정보와 사용자 잔액 정보를 동시에 요청
        const [itemData, balanceData] = await Promise.all([
            request(`/item/${itemId}`),
            request('/payment/myMoney') 
        ]);

        // 3. 받아온 데이터를 전역 변수에 저장
        const userBalance = parseInt(balanceData, 10);
        if (isNaN(userBalance)) throw new Error("사용자 잔액 정보를 가져올 수 없습니다.");
        
        currentItem = itemData;
        currentUserBalance = userBalance;

        // 4. 받아온 데이터를 화면에 표시
        itemNameEl.textContent = currentItem.name; // 👈 "name" 키의 값을 사용
        itemPriceEl.textContent = `${currentItem.price.toLocaleString()}원`; // 👈 "price" 키의 값을 사용
        userBalanceEl.textContent = `${currentUserBalance.toLocaleString()}원`;
        
        updateTotalPrice(); // 총 결제 금액 업데이트

    } catch (error) {
        messageDiv.textContent = `정보를 불러오는 데 실패했습니다: ${error.message}`;
        purchaseButton.disabled = true;
    }
}

/**
 * 수량 변경 시 총 결제 금액을 실시간으로 업데이트하는 함수
 */
function updateTotalPrice() {
    if (!currentItem) return;
    const quantity = parseInt(quantityInput.value, 10);
    const totalPrice = currentItem.price * quantity;
    totalPriceEl.textContent = `${totalPrice.toLocaleString()}원`;
}

/**
 * 결제 버튼 클릭 시 실행되는 이벤트 핸들러
 */
purchaseButton.addEventListener('click', async () => {
    const quantity = parseInt(quantityInput.value, 10);
    const totalPrice = currentItem.price * quantity;

    if (!currentItem || currentUserBalance === null) {
        alert('상품 또는 사용자 정보가 올바르지 않습니다.');
        return;
    }
    if (quantity <= 0) {
        alert('수량은 1개 이상이어야 합니다.');
        return;
    }
    if (currentUserBalance < totalPrice) {
        alert('잔액이 부족합니다.');
        return;
    }
    if (!confirm(`${totalPrice.toLocaleString()}원을 결제하시겠습니까?`)) {
        return;
    }

    try {
        // 👇 백엔드가 @RequestParam을 사용하므로, URL에 쿼리 파라미터로 데이터를 붙여서 보냅니다.
        const endpoint = `/payment/buy?itemId=${currentItem.id}&quantity=${quantity}`;

        // 👇 body 대신 POST 메서드만 지정하여 요청합니다.
        const resultMessage = await request(endpoint, {
            method: 'POST'
        });

        // 백엔드가 성공 시 보내주는 텍스트 메시지를 그대로 사용합니다.
        alert(resultMessage);
        window.location.href = 'history.html'; // 성공 시 내역 페이지로 이동

    } catch (error) {
        messageDiv.textContent = `결제 실패: ${error.message}`;
    }
});

// 수량 입력 시 총액 실시간 변경
quantityInput.addEventListener('input', updateTotalPrice);

// 페이지 초기화 함수 실행
initializePage();