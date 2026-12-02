// script.js

// 1. Menu móvel (aria-expanded, Esc, fecha ao navegar)
const menuBtn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');

function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Fechar' : 'Menu';
}

if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
            setMenu(false);
            menuBtn.focus();
        }
    });
}

// 2. Formulário: valida e abre o WhatsApp com a mensagem pronta (só na home)
const contactForm = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

if (contactForm) {
    contactForm.addEventListener('submit', e => {
        e.preventDefault();
        statusEl.className = '';

        let firstInvalid = null;
        contactForm.querySelectorAll('input[required], textarea[required]').forEach(field => {
            const ok = field.checkValidity();
            field.setAttribute('aria-invalid', String(!ok));
            if (!ok && !firstInvalid) firstInvalid = field;
        });

        if (firstInvalid) {
            statusEl.textContent = 'Revise os campos destacados: ' + (firstInvalid.validationMessage || 'preenchimento obrigatório') + '.';
            statusEl.classList.add('err');
            firstInvalid.focus();
            return;
        }

        const data = new FormData(contactForm);
        const text =
            `Olá! Contato através do site:\n\n*Nome:* ${data.get('nome')}\n*E-mail:* ${data.get('email')}\n` +
            `*Telefone:* ${data.get('telefone')}\n\n*Mensagem:*\n${data.get('mensagem')}`;

        window.open(`https://wa.me/5571991965820?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        statusEl.textContent = 'Abrimos o WhatsApp para você concluir o envio. Obrigada pelo contato!';
        statusEl.classList.add('ok');
        contactForm.reset();
    });
}

// 3. Ano do rodapé
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// 4. Revelar blocos ao rolar (conteúdo visível sem JS)
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js');
    const targets = document.querySelectorAll('main section:not(.hero) .section-head, .svc > *, .cred, .faq details, .loc > *, .contact-grid > *, .cta-band, .steps li, .article h2');
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}

// 5. Eventos de conversão (Plausible): cliques no WhatsApp, e-mail e telefone
document.addEventListener('click', (ev) => {
    const a = ev.target.closest && ev.target.closest('a[href]');
    if (!a || typeof window.plausible !== 'function') return;
    const href = a.getAttribute('href') || '';
    if (href.includes('wa.me')) window.plausible('WhatsApp', { props: { local: a.classList.contains('fab') ? 'botao-flutuante' : (a.closest('header') ? 'cabecalho' : (a.closest('footer') ? 'rodape' : 'pagina')) } });
    else if (href.startsWith('mailto:')) window.plausible('Email');
    else if (href.includes('google.com/maps') || href.includes('waze.com')) window.plausible('Como chegar');
});
