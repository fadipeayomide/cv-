// ============================================
// PORTFOLIO INTERACTIONS, FORM & QR UTILITIES
// ============================================

const themeToggle = document.getElementById('themeToggle');
const body = document.body;
const menuToggle = document.getElementById('mobile-menu');
const navMenu = document.getElementById('primary-navigation');
const navLinks = document.querySelectorAll('.nav-link');
const scrollTopBtn = document.getElementById('scrollTop');
const downloadQrBtn = document.getElementById('downloadQrBtn');

const CONTACT_CONFIG = {
    formspreeEndpoint: 'https://formspree.io/f/mnjooenj',
    whatsappNumber: '2349033212713',
    portfolioUrl: 'https://ayomidefadipe.vercel.app'
};

// ============================================
// 1. THEME TOGGLE (Defaults to Midnight Navy)
// ============================================

function applyTheme(mode) {
    if (mode === 'light') {
        body.classList.add('light-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-moon" aria-hidden="true"></i>';
            themeToggle.title = 'Switch to Midnight Navy theme';
        }
    } else {
        body.classList.remove('light-mode');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-sun" aria-hidden="true"></i>';
            themeToggle.title = 'Switch to Light theme';
        }
    }
    localStorage.setItem('portfolioTheme', mode);
}

const savedTheme = localStorage.getItem('portfolioTheme') || 'midnight';
applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isLight = body.classList.contains('light-mode');
        applyTheme(isLight ? 'midnight' : 'light');
    });
}

// ============================================
// 2. MOBILE MENU & SMOOTH SCROLL
// ============================================

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('active');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute(
            'aria-label',
            isOpen ? 'Close navigation menu' : 'Open navigation menu'
        );
    });
}

navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;

        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - 76;
            window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
        }

        if (navMenu && menuToggle) {
            navMenu.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Open navigation menu');
        }
    });
});

// ============================================
// 3. SCROLL TO TOP & ACTIVE NAV HIGHLIGHT
// ============================================

function handleScroll() {
    const y = window.scrollY;

    if (scrollTopBtn) {
        scrollTopBtn.classList.toggle('visible', y > 350);
    }

    const sections = document.querySelectorAll('header[id], section[id]');
    let currentId = '';

    sections.forEach((sec) => {
        const top = sec.offsetTop - 120;
        const height = sec.offsetHeight;
        if (y >= top && y < top + height) {
            currentId = sec.getAttribute('id');
        }
    });

    navLinks.forEach((link) => {
        const matches = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('active', matches);
    });
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================
// 4. CONTACT FORM VALIDATION & SUBMISSION
// ============================================

const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setFieldError(input, message) {
    if (!input) return;
    clearFieldError(input);
    input.style.borderColor = '#EF4444';

    const small = document.createElement('small');
    small.className = 'field-error';
    small.style.cssText = 'color:#F87171;display:block;margin-top:6px;font-size:0.82rem;';
    small.textContent = message;
    input.parentNode.appendChild(small);
}

function clearFieldError(input) {
    if (!input) return;
    input.style.borderColor = '';
    const existing = input.parentNode.querySelector('.field-error');
    if (existing) existing.remove();
}

function validateContactForm() {
    [nameInput, emailInput, messageInput].forEach(clearFieldError);
    let valid = true;

    const nameVal = nameInput ? nameInput.value.trim() : '';
    const emailVal = emailInput ? emailInput.value.trim() : '';
    const msgVal = messageInput ? messageInput.value.trim() : '';

    if (nameVal.length < 2) {
        setFieldError(nameInput, 'Please enter your full name (at least 2 characters).');
        valid = false;
    }

    if (!emailVal || !isValidEmail(emailVal)) {
        setFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
    }

    if (msgVal.length < 10) {
        setFieldError(messageInput, 'Please enter a message of at least 10 characters.');
        valid = false;
    }

    return valid;
}

function showToast(text, isError = false) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        background: ${isError ? '#7F1D1D' : '#121A30'};
        color: #F8FAFC;
        border: 1px solid ${isError ? '#EF4444' : '#3B82F6'};
        padding: 12px 20px;
        border-radius: 10px;
        font-weight: 600;
        font-size: 0.9rem;
        z-index: 2000;
        box-shadow: 0 10px 25px rgba(2, 6, 23, 0.55);
    `;
    toast.textContent = text;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 4000);
}

async function sendFormEmail(name, email, message) {
    const res = await fetch(CONTACT_CONFIG.formspreeEndpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
    });
    if (!res.ok) {
        throw new Error('Formspree request failed');
    }
}

function openWhatsAppInquiry(name, email, message) {
    const text = encodeURIComponent(
        `*New Portfolio Message*\n*Name:* ${name}\n*Email:* ${email}\n*Message:* ${message}`
    );
    window.open(`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
}

if (contactForm) {
    [nameInput, emailInput, messageInput].forEach((el) => {
        if (el) {
            el.addEventListener('input', () => clearFieldError(el));
        }
    });

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateContactForm()) return;

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();
        const delivery = document.querySelector('input[name="delivery"]:checked')?.value || 'email';

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';

        try {
            if (delivery === 'email' || delivery === 'both') {
                await sendFormEmail(name, email, message);
                showToast('Message sent via email.');
            }
            if (delivery === 'whatsapp' || delivery === 'both') {
                openWhatsAppInquiry(name, email, message);
                showToast('Opening WhatsApp...');
            }
            contactForm.reset();
        } catch (err) {
            console.error(err);
            showToast('Could not send right now. Please try again.', true);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHtml;
        }
    });
}

// ============================================
// 5. QR CODE GENERATOR & LOGO DOWNLOAD
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const qrContainer = document.getElementById('qrcode');
    if (qrContainer && typeof QRCode !== 'undefined') {
        qrContainer.innerHTML = '';
        new QRCode(qrContainer, {
            text: CONTACT_CONFIG.portfolioUrl,
            width: 180,
            height: 180,
            colorDark: '#0A0F1E',
            colorLight: '#FFFFFF',
            correctLevel: QRCode.CorrectLevel.H
        });
    }
});

if (downloadQrBtn) {
    downloadQrBtn.addEventListener('click', () => {
        const container = document.getElementById('qrcode');
        const sourceCanvas = container?.querySelector('canvas');
        const sourceImg = container?.querySelector('img');

        const drawFinalQr = (drawable) => {
            const size = 300;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.drawImage(drawable, 0, 0, size, size);

            const box = 72;
            const x = (size - box) / 2;
            const y = (size - box) / 2;

            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(x, y, box, box);
            ctx.strokeStyle = '#0A0F1E';
            ctx.lineWidth = 4;
            ctx.strokeRect(x, y, box, box);

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 28px Poppins, sans-serif';

            ctx.fillStyle = '#0A0F1E';
            ctx.fillText('F', x + 18, y + 36);
            ctx.fillStyle = '#2563EB';
            ctx.fillText('A', x + 36, y + 36);
            ctx.fillStyle = '#7C3AED';
            ctx.fillText('J', x + 54, y + 36);

            const link = document.createElement('a');
            link.download = 'Fadipe-Ayomide-John-QR-Code.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        };

        if (sourceCanvas) {
            drawFinalQr(sourceCanvas);
        } else if (sourceImg && sourceImg.complete) {
            drawFinalQr(sourceImg);
        } else {
            showToast('QR code is still generating. Please wait a moment.', true);
        }
    });
}
