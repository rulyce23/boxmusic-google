import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Sertakan CSRF token pada setiap request POST/PUT/DELETE (dibutuhkan saat API memakai web middleware)
const token = document.head.querySelector('meta[name="csrf-token"]');
if (token) {
  window.axios.defaults.headers.common['X-CSRF-TOKEN'] = token.content;
}

// Penting: kirim cookie sesi Laravel untuk API agar auth berbasis session bekerja di SPA
window.axios.defaults.withCredentials = true;

// Pastikan baseURL konsisten ke origin yang sama (opsional)
// window.axios.defaults.baseURL = window.location.origin;
