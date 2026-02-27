// Navegação mobile
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
});

document.querySelectorAll(".nav-link").forEach(n => n.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
}));

// Suavizar rolagem para links âncora
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Formulário de contato
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const submitBtn = this.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;
        setTimeout(() => {
            alert('Mensagem enviada com sucesso! Entraremos em contato em breve.');
            this.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 1500);
    });
}

// Chatbot Aurora
const chatWidget = document.getElementById('chat-widget');
const chatLauncher = document.getElementById('chat-launcher');
const chatForm = document.getElementById('chat-form');
const msgInput = document.getElementById('msg');
const messagesContainer = document.getElementById('messages');
const msgTemplate = document.getElementById('tpl-msg');

// Abrir/fechar widget
function toggleWidget() {
    const isHidden = chatWidget.classList.toggle('is-hidden');
    chatLauncher.setAttribute('aria-expanded', !isHidden);
    if (!isHidden) msgInput.focus();
}
function openWidget() {
    chatWidget.classList.remove('is-hidden');
    chatLauncher.setAttribute('aria-expanded', 'true');
    msgInput.focus();
}
chatLauncher.addEventListener('click', toggleWidget);

// Adicionar mensagem ao chat
function addMessage(text, isUser = false, timestamp = new Date()) {
    const bubble = msgTemplate.content.cloneNode(true);
    const bubbleEl = bubble.querySelector('.bubble');
    const contentEl = bubble.querySelector('.bubble__content');
    const timeEl = bubble.querySelector('.bubble__time');

    bubbleEl.classList.add(isUser ? 'user' : 'bot');
    contentEl.textContent = text;
    timeEl.textContent = timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    messagesContainer.appendChild(bubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return bubbleEl;
}

// ---- Indicador de digitação corrigido ----
function simulateTyping() {
    const bubble = msgTemplate.content.cloneNode(true);
    const bubbleEl = bubble.querySelector('.bubble');
    bubbleEl.classList.add('bot', 'typing');

    // Pontos na horizontal e texto embaixo na vertical
    const contentEl = bubble.querySelector('.bubble__content');
    contentEl.innerHTML = `
        <div class="typing">
            <div class="typing-dots">
                <span class="typing__dot"></span>
                <span class="typing__dot"></span>
                <span class="typing__dot"></span>
            </div>
            <span class="typing__text">digitando…</span>
        </div>
    `;

    // não usamos mais o campo time para "digitando"
    bubble.querySelector('.bubble__time').textContent = '';

    messagesContainer.appendChild(bubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return bubbleEl;
}

// --------------------------------------------

// Enviar mensagem
chatForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const message = msgInput.value.trim();
    if (!message) return;

    addMessage(message, true);
    msgInput.value = '';

    const typingBubble = simulateTyping(); // mostra indicador

    try {
        const res = await fetch('http://localhost:5000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const data = await res.json();
        typingBubble.remove(); // remove indicador
        addMessage(data.reply);
    } catch (err) {
        typingBubble.remove();
        addMessage('Erro ao conectar com o servidor. Tente novamente mais tarde.');
    }
});

// Mensagem inicial quando o widget é aberto pela primeira vez
let firstOpen = true;
chatLauncher.addEventListener('click', function() {
    if (firstOpen && messagesContainer.children.length === 0) {
        firstOpen = false;
        setTimeout(() => {
            addMessage("Olá! Eu sou a Aurora, sua assistente virtual. Estou aqui para conversar e oferecer apoio. Como posso te ajudar hoje?");
        }, 500);
    }
});

// Fechar clicando fora do widget
document.addEventListener('click', function(e) {
    if (!chatWidget.classList.contains('is-hidden') && 
        !chatWidget.contains(e.target) && 
        !chatLauncher.contains(e.target)) {
        chatWidget.classList.add('is-hidden');
        chatLauncher.setAttribute('aria-expanded', 'false');
    }
});

// Permitir enviar mensagem com Enter (Shift + Enter = nova linha)
msgInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    chatForm.requestSubmit();
  }
});

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Adicionar classe de animação para elementos
    const animatedElements = document.querySelectorAll('.highlight-box, .info-card, .stat-item, .help-card, .tip');
    animatedElements.forEach((el, index) => {
        el.style.animationDelay = `${index * 0.1}s`;
        el.classList.add('fade-in');
    });
});