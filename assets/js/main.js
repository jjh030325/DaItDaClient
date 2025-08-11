document.addEventListener('DOMContentLoaded', () => {
    // 로컬 저장소에서 토큰을 가져옵니다.
    const authToken = localStorage.getItem('authToken');

    const menuBeforeLogin = document.getElementById('menu-before-login');
    const menuAfterLogin = document.getElementById('menu-after-login');
    const logoutButton = document.getElementById('logout-button');
    const welcomeMessage = document.getElementById('welcome-message');
    const menuSearch = document.getElementById('menu-search');

    // '구매 내역' 메뉴 요소를 가져옵니다.
    const menuHistory = document.getElementById('menu-history');

    if (authToken) {
        // 토큰이 있을 경우 (로그인 상태)
        menuBeforeLogin.style.display = 'none';
        menuAfterLogin.style.display = 'block';
        menuSearch.style.display = 'list-item';
        
        // '구매 내역' 메뉴를 보여줍니다.
        menuHistory.style.display = 'list-item';

        welcomeMessage.textContent = '환영합니다! 👋';

    } else {
        // 토큰이 없을 경우 (로그아웃 상태)
        menuBeforeLogin.style.display = 'block';
        menuAfterLogin.style.display = 'none';
        menuSearch.style.display = 'none';

        // '구매 내역' 메뉴를 숨깁니다.
        menuHistory.style.display = 'none';
    }

    // 로그아웃 버튼에 클릭 이벤트 추가
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('authToken');
        alert('로그아웃 되었습니다.');
        window.location.reload();
    });
});