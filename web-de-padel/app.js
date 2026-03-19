// ===========================
// MENÚ BURGER (móvil)
// ===========================
const burger = document.getElementById('burger');
const navLinks = document.querySelector('.nav__links');
const btnNav = document.querySelector('.btn--nav');

burger.addEventListener('click', () => {
  navLinks.classList.toggle('nav--open');
  btnNav && btnNav.classList.toggle('nav--open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('nav--open');
  });
});

// ===========================
// NAV SCROLL - shrink al bajar
// ===========================
const nav = document.querySelector('.nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    nav.style.padding = '10px 60px';
    nav.style.background = 'rgba(13,13,13,0.97)';
  } else {
    nav.style.padding = '';
    nav.style.background = '';
  }
});

// ===========================
// CONTADOR ANIMADO (stats)
// ===========================
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString('es-ES');
  }, 16);
}

const statNums = document.querySelectorAll('.stat__num');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

statNums.forEach(num => statsObserver.observe(num));

// ===========================
// FADE IN AL HACER SCROLL
// ===========================
const fadeEls = document.querySelectorAll(
  '.sobre, .cancha-card, .horario-row, .contacto__info, .contacto__map'
);

const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(28px)';
  el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  fadeObserver.observe(el);
});

// ===========================
// LOCALSTORAGE - RESERVAS
// ===========================
const STORAGE_KEY = 'lacancha_reservas';

function getReservas() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveReserva(reserva) {
  const reservas = getReservas();
  reserva.id = Date.now();
  reserva.fechaCreacion = new Date().toLocaleString('es-ES');
  reservas.push(reserva);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservas));
}

function deleteReserva(id) {
  const reservas = getReservas().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservas));
  renderTablaReservas();
}

function renderTablaReservas() {
  const tbody = document.getElementById('reservasTbody');
  const empty = document.getElementById('reservasEmpty');
  const counter = document.getElementById('reservasCounter');
  if (!tbody) return;

  const reservas = getReservas();
  counter.textContent = reservas.length;

  if (reservas.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  tbody.innerHTML = reservas.map(r => `
    <tr class="reservas-table__row">
      <td>${r.nombre}</td>
      <td>${r.email}</td>
      <td>${r.fecha}</td>
      <td><span class="cancha-badge">${r.cancha}</span></td>
      <td>${r.hora}</td>
      <td>${r.fechaCreacion}</td>
      <td>
        <button class="btn-delete" onclick="deleteReserva(${r.id})" title="Eliminar reserva">✕</button>
      </td>
    </tr>
  `).join('');
}

// ===========================
// FORMULARIO DE RESERVA
// ===========================
const btnReservar = document.getElementById('btnReservar');
const formMsg = document.getElementById('formMsg');

btnReservar.addEventListener('click', () => {
  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const fecha = document.getElementById('fecha').value;
  const cancha = document.getElementById('cancha').value;
  const hora = document.getElementById('hora').value;

  if (!nombre || !email || !fecha || !cancha || !hora) {
    formMsg.textContent = '⚠️ Por favor, completa todos los campos.';
    formMsg.className = 'form-msg error';
    return;
  }

  if (!isValidEmail(email)) {
    formMsg.textContent = '⚠️ Introduce un email válido.';
    formMsg.className = 'form-msg error';
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(fecha) < today) {
    formMsg.textContent = '⚠️ La fecha no puede ser en el pasado.';
    formMsg.className = 'form-msg error';
    return;
  }

  btnReservar.disabled = true;
  btnReservar.textContent = 'Procesando...';

  setTimeout(() => {
    saveReserva({ nombre, email, fecha, cancha, hora });
    renderTablaReservas();

    formMsg.textContent = `✅ ¡Reserva confirmada, ${nombre}! Te enviamos los detalles a ${email}.`;
    formMsg.className = 'form-msg success';
    btnReservar.disabled = false;
    btnReservar.textContent = 'Confirmar Reserva';

    ['nombre', 'email', 'fecha', 'cancha', 'hora'].forEach(id => {
      document.getElementById(id).value = '';
    });

    setTimeout(() => {
      formMsg.textContent = '';
      formMsg.className = 'form-msg';
    }, 5000);
  }, 1200);
});

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Botón limpiar todas las reservas
document.getElementById('btnLimpiarReservas').addEventListener('click', () => {
  if (confirm('¿Seguro que quieres eliminar todas las reservas?')) {
    localStorage.removeItem(STORAGE_KEY);
    renderTablaReservas();
  }
});

// ===========================
// SMOOTH SCROLL con offset nav
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = nav.offsetHeight;
    window.scrollTo({
      top: target.offsetTop - navH - 16,
      behavior: 'smooth'
    });
  });
});

// ===========================
// INIT
// ===========================
renderTablaReservas();
