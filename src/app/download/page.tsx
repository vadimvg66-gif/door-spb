import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Скачать исходный код — ДВЕРИ СПб",
};

export default function DownloadPage() {
  return (
    <main className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 sm:p-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-3">
          Исходный код проекта
        </h1>
        <p className="text-stone-600 mb-8">
          Архив содержит все файлы проекта (кроме зависимостей и служебных папок).
          Размер ~1 МБ. Архив собирается заново при каждом нажатии — всегда свежая версия.
          Распакуйте и следуйте инструкции по загрузке на GitHub.
        </p>
        <a
          href="/api/download"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-4 text-base font-semibold text-white transition hover:bg-stone-800 active:scale-[0.98]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Скачать архив (.zip)
        </a>
        <div className="mt-8 pt-6 border-t border-stone-200">
          <Link href="/" className="text-sm text-stone-500 hover:text-stone-800 transition">
            ← Вернуться на главную
          </Link>
        </div>
      </div>
    </main>
  );
}
