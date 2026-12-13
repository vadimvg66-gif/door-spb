import Link from "next/link";
import { Check, ExternalLink, KeyRound, Upload, Rocket, Globe, AlertCircle, Container } from "lucide-react";

export const metadata = {
  title: "Деплой на Render — ДВЕРИ СПб",
};

export default function DeployPage() {
  return (
    <main className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
          <Link href="/" className="text-sm text-stone-500 hover:text-stone-800 transition">
            ← На главную
          </Link>
          <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
            Деплой на Render
          </h1>
          <p className="mt-3 text-lg text-stone-600">
            Пошаговая инструкция по публикации сайта «ДВЕРИ СПб» из GitHub-репозитория.
            Деплой через Docker — самый надёжный способ, так как Render не поддерживает
            пакетный менеджер bun в стандартном окружении.
          </p>
          <Link
            href="/deploy-timeweb"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-2.5 text-sm font-medium text-green-800 transition hover:bg-green-100"
          >
            🇷🇺 Нужен российский сервис? Инструкция для Timeweb Cloud →
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10 space-y-10">
        {/* Важное предупреждение */}
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900 space-y-2">
            <p className="font-semibold">Почему именно Docker?</p>
            <p>
              Render по умолчанию использует <code className="px-1 py-0.5 rounded bg-amber-100 font-mono text-xs">npm</code> и
              старую версию Node.js. Проект требует Node.js 24+ и пакетный менеджер{" "}
              <code className="px-1 py-0.5 rounded bg-amber-100 font-mono text-xs">bun</code>.
              Docker-деплой собирает проект в нужном окружении и запускает готовый standalone-сервер.
              Файл <code className="px-1 py-0.5 rounded bg-amber-100 font-mono text-xs">render.yaml</code> уже
              настроен в репозитории.
            </p>
          </div>
        </div>

        {/* Step 1 */}
        <Step
          number={1}
          icon={<Upload className="w-5 h-5" />}
          title="Создайте Web Service на Render"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                Откройте{" "}
                <a
                  href="https://dashboard.render.com/select-repo?type=web"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-stone-900 underline decoration-stone-300 underline-offset-2 hover:decoration-stone-900"
                >
                  dashboard.render.com <ExternalLink className="w-3.5 h-3.5" />
                </a>
                . Войдите через GitHub-аккаунт.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Нажмите <strong className="text-stone-900">«New +»</strong> →{" "}
                <strong className="text-stone-900">«Web Service»</strong>. Выберите ваш
                GitHub-репозиторий из списка (или подключите, если его нет).
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                На странице настройки выберите{" "}
                <strong className="text-stone-900">Runtime → «Docker»</strong>.
                Render автоматически найдёт <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">Dockerfile</code> и{" "}
                <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">render.yaml</code> в репозитории.
              </span>
            </li>
          </ol>
        </Step>

        {/* Step 2 */}
        <Step
          number={2}
          icon={<Container className="w-5 h-5" />}
          title="Проверьте настройки сборки"
        >
          <p className="text-stone-700 mb-4">
            При выборе Docker-рантайма настройки подставляются автоматически из{" "}
            <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">render.yaml</code>.
            Проверьте, что поля заполнены так:
          </p>
          <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-stone-100">
                <Row label="Runtime" value="Docker" />
                <Row label="Dockerfile Path" value="./Dockerfile" />
                <Row label="Docker Build Context Directory" value="." />
                <Row label="Health Check Path" value="/" />
                <Row label="Plan" value="Free (или выше)" />
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900">
              Не выбирайте runtime «Node» — он использует <code className="font-mono text-xs">npm</code> вместо{" "}
              <code className="font-mono text-xs">bun</code>, и сборка упадёт. Только <strong>Docker</strong>.
            </p>
          </div>
        </Step>

        {/* Step 3 */}
        <Step
          number={3}
          icon={<KeyRound className="w-5 h-5" />}
          title="Добавьте переменные окружения"
        >
          <p className="text-stone-700 mb-4">
            В разделе <strong className="text-stone-900">«Environment»</strong> (или на странице
            настройки в поле «Environment Variables») добавьте переменные для отправки заявок в Telegram:
          </p>
          <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-stone-50">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-stone-700">Имя</th>
                  <th className="px-4 py-2.5 text-left font-semibold text-stone-700">Значение</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                <tr>
                  <td className="px-4 py-3 font-mono text-stone-800">
                    TELEGRAM_BOT_TOKEN
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    Токен бота от{" "}
                    <a
                      href="https://t.me/BotFather"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-stone-900 underline decoration-stone-300 underline-offset-2"
                    >
                      @BotFather
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-stone-800">
                    TELEGRAM_CHAT_ID
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    ID чата, куда придут заявки
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-stone-500">
            Без этих переменных формы будут работать, но заявки не уйдут в Telegram —
            пользователь увидит контактный телефон вместо подтверждения.
            Можно добавить позже в Settings → Environment.
          </p>
        </Step>

        {/* Step 4 */}
        <Step
          number={4}
          icon={<Rocket className="w-5 h-5" />}
          title="Запустите деплой"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                Нажмите <strong className="text-stone-900">«Create Web Service»</strong> (или{" "}
                <strong className="text-stone-900">«Apply»</strong>). Render начнёт сборку Docker-образа —
                это занимает 5–10 минут: установка зависимостей через bun и генерация 1400+ страниц каталога.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Следите за логами в разделе <strong className="text-stone-900">«Logs»</strong>.
                Когда увидите <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">▲ Next.js 16</code> и
                список маршрутов — сборка прошла успешно.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                Сайт откроется по адресу вида{" "}
                <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">
                  doors-spb.onrender.com
                </code>
                . На бесплатном тарифе первый запрос может занять 30–60 секунд («холодный старт»).
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              <span>
                Все будущие <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">git push</code> в
                главную ветку GitHub будут автоматически запускать новый деплой —
                обновления публикуются сами.
              </span>
            </li>
          </ol>
        </Step>

        {/* Step 5 — Troubleshooting */}
        <Step
          number={5}
          icon={<AlertCircle className="w-5 h-5" />}
          title="Если сборка падает"
        >
          <div className="space-y-4 text-stone-700">
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">«script build exited with code 1»</p>
              <p className="text-sm">
                Чаще всего — выбран runtime «Node» вместо «Docker». В{" "}
                <strong className="text-stone-900">Settings → Runtime</strong> переключитесь на{" "}
                <strong className="text-stone-900">«Docker»</strong> и запустите{" "}
                <strong className="text-stone-900">Manual Deploy → Clear build cache & deploy</strong>.
              </p>
            </div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">Нехватка памяти при сборке</p>
              <p className="text-sm">
                Генерация 1400+ страниц требует памяти. В Dockerfile уже задано{" "}
                <code className="font-mono text-xs">NODE_OPTIONS=--max-old-space-size=4096</code>.
                Если сборка всё равно падает — на бесплатном тарифе Render даёт 512 МБ для сборки Docker.
                Решение: перейти на тариф <strong className="text-stone-900">Starter</strong> ($7/мес) —
                он даёт 512 МБ RAM и более быструю сборку.
              </p>
            </div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">«bun: not found»</p>
              <p className="text-sm">
                Это значит, что Render использует не Docker, а Node-рантайм. Переключитесь на{" "}
                <strong className="text-stone-900">Docker</strong> — в Dockerfile установлен{" "}
                <code className="font-mono text-xs">oven/bun:1</code>.
              </p>
            </div>
          </div>
        </Step>

        {/* Step 6 */}
        <Step
          number={6}
          icon={<Globe className="w-5 h-5" />}
          title="Подключите свой домен (опционально)"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                В сервисе на Render откройте{" "}
                <strong className="text-stone-900">Settings → Custom Domains → Add Custom Domain</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Введите домен (например{" "}
                <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">
                  dveri-spb.ru
                </code>
                ).
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                Render покажет DNS-записи. Добавьте их в панели регистратора домена:
                A-запись с IP-адресом Render и/или CNAME{" "}
                <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">
                  your-service.onrender.com
                </code>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              <span>
                После обновления DNS (обычно 10–30 минут) SSL-сертификат выдаётся
                автоматически. Сайт открывается по вашему адресу.
              </span>
            </li>
          </ol>
          <p className="mt-4 text-sm text-stone-500">
            Подключение своего домена доступно только на платном тарифе (Starter и выше).
          </p>
        </Step>

        {/* Summary */}
        <div className="rounded-2xl bg-stone-900 text-white p-6 sm:p-8">
          <h2 className="text-xl font-bold mb-4">Что готово к деплою</h2>
          <ul className="space-y-2 text-stone-300 text-sm">
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              <span>1410 дверей в каталоге (974 Браво + 436 Аэлита)</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              <span>Каталог с бесконечной прокруткой и фильтрами</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              <span>Корзина, оформление заказа, форма замера → Telegram</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              <span>Страницы: главная, каталог, скидки, фабрики, услуги</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              <span>Dockerfile + render.yaml настроены для Render</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
              <span>standalone-сервер Next.js — минимальный размер образа</span>
            </li>
          </ul>
        </div>

        <div className="text-center pt-4 pb-10">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-stone-800 active:scale-[0.98]"
          >
            ← На главную
          </Link>
        </div>
      </div>
    </main>
  );
}

function Step({
  number,
  icon,
  title,
  children,
}: {
  number: number;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-stone-900 text-white flex items-center justify-center">
          {icon}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-stone-400">Шаг {number}</span>
        </div>
        <h2 className="text-xl font-bold text-stone-900">{title}</h2>
      </div>
      <div className="pl-0 sm:pl-[3.25rem]">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td className="px-4 py-3 font-medium text-stone-600 text-sm">{label}</td>
      <td className="px-4 py-3 font-mono text-stone-900 text-sm">{value}</td>
    </tr>
  );
}
