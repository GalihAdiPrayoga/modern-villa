// Memberi kelas .in saat elemen masuk layar; geraknya ada di global.css. Tanpa skrip ini semua isi tetap tampil.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting && boundingClientRect.top > 0) continue;   // yang sudah terlewat langsung tampil
      target.classList.add('in'); seen.unobserve(target);
    }
  }, { rootMargin: '0px 0px -20% 0px' });
  document.documentElement.classList.add('motion');
  // gambar yang tertutup clip-path dianggap belum terlihat dan tidak diunduh browser, jadi unduh setelah halaman siap
  const load = () => document.querySelectorAll('main img').forEach(img => { img.loading = 'eager'; });
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
  document.querySelectorAll('.cut-head, .cut-fig, .nums, .light .shot, .light-text, .wide, .mats-text, .mats .shot, .crew, .end, .end .shot, .foot').forEach(el => seen.observe(el));
}
