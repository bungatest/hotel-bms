import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="glass-card mx-auto max-w-xl p-10 text-center">
      <p className="text-[12px] font-medium uppercase tracking-wider text-[#c2410c]">
        Error 404
      </p>
      <h2 className="mt-1 text-[28px] font-medium tracking-[-0.02em] text-[#111827]">
        Halaman Tidak Ditemukan
      </h2>
      <p className="mt-2 text-[14px] font-normal text-[#475569]">
        Alamat yang Anda buka tidak tersedia pada aplikasi Hotel Energy &amp;
        Utilities BMS.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex items-center justify-center rounded-full bg-[#F26A0F] px-5 py-2 text-[14px] font-medium text-white transition hover:bg-[#d95d0a]"
      >
        Kembali ke Overview
      </Link>
    </section>
  );
}
