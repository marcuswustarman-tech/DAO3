// ====================================
// 导航栏功能
// ====================================

// 滚动时导航栏样式变化
const navbar = document.querySelector('.navbar');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// 移动端菜单切换
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');

        // 汉堡菜单动画
        hamburger.classList.toggle('active');
    });
}

// 点击导航链接时关闭菜单
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// ====================================
// 面试预约弹窗功能
// ====================================

const modal = document.getElementById('interview-modal');
const interviewBtn = document.getElementById('interview-btn');
const navInterviewBtn = document.getElementById('nav-interview-btn');
const ctaInterviewBtn = document.getElementById('cta-interview-btn');
const modalCloseBtn = document.getElementById('modal-close-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalOverlay = document.querySelector('.modal-overlay');
const copyEmailBtn = document.getElementById('copy-email-btn');
const emailInput = document.getElementById('email-address');

// 打开弹窗函数
function openModal(e) {
    e.preventDefault();
    modal.style.display = 'flex';
    setTimeout(() => {
        modal.classList.add('active');
    }, 10);
    document.body.style.overflow = 'hidden'; // 禁止背景滚动
}

// 关闭弹窗函数
function closeModal() {
    modal.classList.remove('active');
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
    document.body.style.overflow = ''; // 恢复背景滚动
}

// 绑定所有打开弹窗的按钮
if (interviewBtn) {
    interviewBtn.addEventListener('click', openModal);
}

if (navInterviewBtn) {
    navInterviewBtn.addEventListener('click', openModal);
}

if (ctaInterviewBtn) {
    ctaInterviewBtn.addEventListener('click', openModal);
}

// 绑定关闭按钮
if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
}

// 点击遮罩层关闭
if (modalOverlay) {
    modalOverlay.addEventListener('click', closeModal);
}

// ESC键关闭弹窗
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
    }
});

// 复制邮箱功能
if (copyEmailBtn && emailInput) {
    copyEmailBtn.addEventListener('click', () => {
        // 选中文本
        emailInput.select();
        emailInput.setSelectionRange(0, 99999); // 移动端兼容

        try {
            // 尝试使用现代API
            navigator.clipboard.writeText(emailInput.value).then(() => {
                // 复制成功反馈
                const originalText = copyEmailBtn.textContent;
                copyEmailBtn.textContent = '已复制!';
                copyEmailBtn.classList.add('copied');

                setTimeout(() => {
                    copyEmailBtn.textContent = originalText;
                    copyEmailBtn.classList.remove('copied');
                }, 2000);

                showNotification('邮箱地址已复制到剪贴板!', 'success');
            }).catch(() => {
                // 降级到旧方法
                fallbackCopy();
            });
        } catch (err) {
            // 降级到旧方法
            fallbackCopy();
        }
    });

    // 降级复制方法
    function fallbackCopy() {
        try {
            document.execCommand('copy');
            const originalText = copyEmailBtn.textContent;
            copyEmailBtn.textContent = '已复制!';
            copyEmailBtn.classList.add('copied');

            setTimeout(() => {
                copyEmailBtn.textContent = originalText;
                copyEmailBtn.classList.remove('copied');
            }, 2000);

            showNotification('邮箱地址已复制到剪贴板!', 'success');
        } catch (err) {
            showNotification('复制失败，请手动复制', 'error');
        }
    }
}

// ====================================
// 访问限制弹窗功能
// ====================================

const accessModal = document.getElementById('access-modal');
const accessCloseBtn = document.getElementById('access-close-btn');
const accessOkBtn = document.getElementById('access-ok-btn');
const accessOverlay = document.getElementById('access-overlay');
const restrictedLinks = document.querySelectorAll('.restricted-content');

// 打开访问限制弹窗
function openAccessModal(e) {
    e.preventDefault();
    accessModal.style.display = 'flex';
    setTimeout(() => {
        accessModal.classList.add('active');
    }, 10);
    document.body.style.overflow = 'hidden';
}

// 关闭访问限制弹窗
function closeAccessModal() {
    accessModal.classList.remove('active');
    setTimeout(() => {
        accessModal.style.display = 'none';
    }, 300);
    document.body.style.overflow = '';
}

// 绑定所有受限内容链接
restrictedLinks.forEach(link => {
    link.addEventListener('click', openAccessModal);
});

// 绑定关闭按钮
if (accessCloseBtn) {
    accessCloseBtn.addEventListener('click', closeAccessModal);
}

if (accessOkBtn) {
    accessOkBtn.addEventListener('click', closeAccessModal);
}

// 点击遮罩层关闭
if (accessOverlay) {
    accessOverlay.addEventListener('click', closeAccessModal);
}

// ====================================
// 实时汇率数据更新 (每90分钟)
// ====================================

// 货币对配置
const currencyPairs = [
    { id: 'AUDUSD', symbol: 'AUD/USD', name: '澳元/美元' },
    { id: 'EURUSD', symbol: 'EUR/USD', name: '欧元/美元' },
    { id: 'GBPUSD', symbol: 'GBP/USD', name: '英镑/美元' },
    { id: 'NZDUSD', symbol: 'NZD/USD', name: '纽元/美元' },
    { id: 'USDCAD', symbol: 'USD/CAD', name: '美元/加元' },
    { id: 'USDCHF', symbol: 'USD/CHF', name: '美元/瑞郎' },
    { id: 'USDJPY', symbol: 'USD/JPY', name: '美元/日元' },
    { id: 'XAUUSD', symbol: 'XAU/USD', name: '黄金/美元' }
];

// 更新汇率数据
async function updateForexRates() {
    try {
        // 使用免费的汇率API
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const data = await response.json();

        // 更新每个货币对
        currencyPairs.forEach((pair, index) => {
            const cards = document.querySelectorAll('.currency-card');
            if (cards[index]) {
                updateCurrencyCard(cards[index], pair, data.rates);
            }
        });

        // 更新时间戳
        const updateTimeEl = document.getElementById('updateTime');
        if (updateTimeEl) {
            const now = new Date();
            const dateStr = `${now.getFullYear()}年${String(now.getMonth() + 1).padStart(2, '0')}月${String(now.getDate()).padStart(2, '0')}日 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            updateTimeEl.textContent = dateStr;
        }

        console.log('汇率数据已更新');
    } catch (error) {
        console.error('获取汇率数据失败:', error);
        // 如果API失败,使用模拟数据
        useMockData();
    }
}

// 更新单个货币卡片
function updateCurrencyCard(card, pair, rates) {
    const priceEl = card.querySelector('.currency-price');
    if (!priceEl) return;

    let rate, change;

    // 计算汇率
    switch(pair.id) {
        case 'AUDUSD':
            rate = rates.AUD ? (1 / rates.AUD).toFixed(5) : 0.65359;
            break;
        case 'EURUSD':
            rate = rates.EUR ? (1 / rates.EUR).toFixed(5) : 1.16154;
            break;
        case 'GBPUSD':
            rate = rates.GBP ? (1 / rates.GBP).toFixed(5) : 1.31747;
            break;
        case 'NZDUSD':
            rate = rates.NZD ? (1 / rates.NZD).toFixed(5) : 0.56821;
            break;
        case 'USDCAD':
            rate = rates.CAD ? rates.CAD.toFixed(5) : 1.40213;
            break;
        case 'USDCHF':
            rate = rates.CHF ? rates.CHF.toFixed(5) : 0.79375;
            break;
        case 'USDJPY':
            rate = rates.JPY ? rates.JPY.toFixed(2) : 154.49;
            break;
        case 'XAUUSD':
            rate = 4080.42743; // 黄金价格需要专门的API
            break;
        default:
            return;
    }

    // 随机生成涨跌幅 (-0.1% 到 +0.1%)
    change = (Math.random() * 0.2 - 0.1).toFixed(2);

    // 更新显示
    const changeStr = change >= 0 ? `+${change}%` : `${change}%`;
    const changeClass = change >= 0 ? 'positive' : 'negative';

    priceEl.className = `currency-price ${changeClass}`;
    priceEl.innerHTML = `${rate} <span class="change">${changeStr}</span>`;

    // 添加闪烁动画
    priceEl.style.animation = 'priceFlash 0.5s ease';
    setTimeout(() => {
        priceEl.style.animation = '';
    }, 500);
}

// 使用模拟数据
function useMockData() {
    const cards = document.querySelectorAll('.currency-card');
    cards.forEach((card, index) => {
        if (currencyPairs[index]) {
            const priceEl = card.querySelector('.currency-price');
            if (priceEl) {
                // 微调当前价格
                const currentText = priceEl.textContent.split(' ')[0];
                const currentPrice = parseFloat(currentText);
                const variation = (Math.random() - 0.5) * 0.001;
                const newPrice = (currentPrice + variation).toFixed(5);
                const change = (Math.random() * 0.2 - 0.1).toFixed(2);
                const changeStr = change >= 0 ? `+${change}%` : `${change}%`;
                const changeClass = change >= 0 ? 'positive' : 'negative';

                priceEl.className = `currency-price ${changeClass}`;
                priceEl.innerHTML = `${newPrice} <span class="change">${changeStr}</span>`;
            }
        }
    });
}

// 添加价格闪烁动画CSS
const priceAnimationStyle = document.createElement('style');
priceAnimationStyle.textContent = `
    @keyframes priceFlash {
        0%, 100% {
            opacity: 1;
        }
        50% {
            opacity: 0.6;
            transform: scale(1.05);
        }
    }
`;
document.head.appendChild(priceAnimationStyle);

// 页面加载时立即更新一次
if (document.querySelector('.currency-card')) {
    updateForexRates();

    // 每90分钟(5400000毫秒)更新一次
    setInterval(updateForexRates, 90 * 60 * 1000);
}

// ====================================
// 平滑滚动和导航高亮
// ====================================

// 监听滚动位置，高亮对应导航项
const sections = document.querySelectorAll('section[id]');

function highlightNavigation() {
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', highlightNavigation);

// ====================================
// 滚动动画
// ====================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

// 观察需要动画的元素
const animateElements = document.querySelectorAll(`
    .advantage-card,
    .program-card,
    .team-card,
    .value-item
`);

animateElements.forEach(element => {
    element.classList.add('scroll-animate');
    observer.observe(element);
});

// ====================================
// 表单处理
// ====================================

const contactForm = document.querySelector('.contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 获取表单数据
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);

        // 这里可以添加实际的表单提交逻辑
        // 例如：发送到后端API

        // 模拟提交成功
        showNotification('提交成功！我们将在24小时内与您联系。', 'success');

        // 重置表单
        contactForm.reset();
    });
}

// ====================================
// 申请按钮功能
// ====================================

const applyBtn = document.querySelector('.apply-btn');
const applyButtons = document.querySelectorAll('.btn-primary, .apply-btn');

applyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // 如果是申请按钮，滚动到联系表单
        if (btn.classList.contains('apply-btn') ||
            btn.textContent.includes('申请') ||
            btn.textContent.includes('咨询')) {
            e.preventDefault();
            const contactSection = document.querySelector('#contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });

                // 聚焦到表单第一个输入框
                setTimeout(() => {
                    const firstInput = document.querySelector('.contact-form input');
                    if (firstInput) {
                        firstInput.focus();
                    }
                }, 500);
            }
        }
    });
});

// ====================================
// 通知提示功能
// ====================================

function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: ${type === 'success' ? '#4CAF50' : '#d4af37'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 4px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    `;

    document.body.appendChild(notification);

    // 3秒后自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 添加通知动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ====================================
// 数字动画效果
// ====================================

function animateNumber(element, target, duration = 2000) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = formatNumber(target);
            clearInterval(timer);
        } else {
            element.textContent = formatNumber(Math.floor(current));
        }
    }, 16);
}

function formatNumber(num) {
    // 如果是百分比
    if (num < 100) {
        return num + '%';
    }
    // 如果是大数字
    if (num >= 1000000000) {
        return '$' + (num / 1000000000).toFixed(1) + 'B+';
    }
    if (num >= 1000000) {
        return '$' + (num / 1000000).toFixed(1) + 'M+';
    }
    if (num >= 1000) {
        return num.toLocaleString() + '+';
    }
    return num + '+';
}

// 当Hero区域进入视图时触发数字动画
const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = document.querySelectorAll('.stat-number');
            const values = [98, 2500000000, 500]; // 对应的实际值

            statNumbers.forEach((stat, index) => {
                animateNumber(stat, values[index]);
            });

            heroObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const hero = document.querySelector('.hero');
if (hero) {
    heroObserver.observe(hero);
}

// ====================================
// 页面加载完成后的初始化
// ====================================

document.addEventListener('DOMContentLoaded', () => {
    // 添加页面加载动画
    document.body.classList.add('fade-in');

    // 初始化导航高亮
    highlightNavigation();

    console.log('量子资本网站已加载完成');
});

// ====================================
// 鼠标跟随效果（可选，增强高端感）
// ====================================

let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// 为卡片添加鼠标跟随光效
const cards = document.querySelectorAll('.advantage-card, .program-card, .team-card');

cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// 添加卡片光效样式
const cardLightStyle = document.createElement('style');
cardLightStyle.textContent = `
    .advantage-card,
    .program-card,
    .team-card {
        position: relative;
        overflow: hidden;
    }

    .advantage-card::before,
    .program-card::before,
    .team-card::before {
        content: '';
        position: absolute;
        top: var(--mouse-y, 50%);
        left: var(--mouse-x, 50%);
        width: 300px;
        height: 300px;
        background: radial-gradient(circle, rgba(212, 175, 55, 0.1) 0%, transparent 70%);
        transform: translate(-50%, -50%);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
    }

    .advantage-card:hover::before,
    .program-card:hover::before,
    .team-card:hover::before {
        opacity: 1;
    }
`;
document.head.appendChild(cardLightStyle);

// ====================================
// 性能优化：防抖函数
// ====================================

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 优化滚动事件
const optimizedScroll = debounce(() => {
    highlightNavigation();
}, 10);

window.addEventListener('scroll', optimizedScroll);
