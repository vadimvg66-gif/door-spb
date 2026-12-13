import Link from "next/link";
import { Check, ExternalLink, KeyRound, Upload, Rocket, Globe, AlertCircle, Container, CreditCard } from "lucide-react";

export const metadata = {
  title: "Деплой на Timeweb Cloud — ДВЕРИ СПб",
};

export default function DeployTimewebPage() {
  return (
    <main className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
          <Link href="/deploy" className="text-sm text-stone-500 hover:text-stone-800 transition">
            ← Инструкция для Render
          </Link>
          <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
            Деплой на Timeweb Cloud
          </h1>
          <p className="mt-3 text-lg text-stone-600">
            Пошаговая инструкция по публикации сайта «ДВЕРИ СПб» из GitHub-репозитория.
            Timeweb Cloud — российский облачный сервис: оплата картой «Мир» или любой
            российской картой, серверы в Москве и Санкт-Петербурге, автоматическая сборка
            из GitHub через Docker.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10 space-y-10">
        {/* Почему Timeweb */}
        <div className="rounded-xl bg-green-50 border border-green-200 p-5 flex gap-3">
          <CreditCard className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-green-900 space-y-2">
            <p className="font-semibold">Почему Timeweb Cloud?</p>
            <ul className="space-y-1.5">
              <li>• Принимает карты «Мир», Visa и Mastercard российских банков</li>
              <li>• Серверы в России — сайт открывается быстро для российских пользователей</li>
              <li>• Поддержка Docker — ваш <code className="px-1 py-0.5 rounded bg-green-100 font-mono text-xs">Dockerfile</code> из репозитория уже готов</li>
              <li>• Автоматическая сборка при <code className="px-1 py-0.5 rounded bg-green-100 font-mono text-xs">git push</code> в GitHub</li>
              <li>• Цены от ~200 ₽/мес, есть бесплатный пробный период</li>
            </ul>
          </div>
        </div>

        {/* Step 1 — Регистрация */}
        <Step
          number={1}
          icon={<CreditCard className="w-5 h-5" />}
          title="Зарегистрируйтесь на Timeweb Cloud"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                Откройте{" "}
                <a
                  href="https://timeweb.cloud"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-stone-900 underline decoration-stone-300 underline-offset-2 hover:decoration-stone-900"
                >
                  timeweb.cloud <ExternalLink className="w-3.5 h-3.5" />
                </a>
                . Нажмите «Регистрация» в правом верхнем углу.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Укажите email и придумайте пароль, либо войдите через ВКонтакте или GitHub.
                Подтвердите номер телефона кодом из SMS.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                Пополните баланс: «Оплата» → выберите удобный способ (карта «Мир»,
                СБП, банковский перевод). Достаточно внести ~300 ₽ для начала.
              </span>
            </li>
          </ol>
        </Step>

        {/* Step 2 — Создание приложения */}
        <Step
          number={2}
          icon={<Upload className="w-5 h-5" />}
          title="Создайте приложение из GitHub"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                В панели управления откройте раздел{" "}
                <strong className="text-stone-900">«Облачная платформа»</strong> →{" "}
                <strong className="text-stone-900">«Apps»</strong> (или просто «Приложения»).
                Нажмите <strong className="text-stone-900">«Создать»</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Выберите источник <strong className="text-stone-900">«GitHub»</strong>.
                Если аккаунт GitHub ещё не привязан — нажмите «Подключить GitHub»
                и разрешите доступ Timeweb к вашим репозиториям.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                В списке репозиториев выберите ваш репозиторий с проектом «ДВЕРИ СПб».
                Выберите ветку <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">main</code>{" "}
                (или <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">master</code>).
              </span>
            </li>
          </ol>
        </Step>

        {/* Step 3 — Настройка сборки */}
        <Step
          number={3}
          icon={<Container className="w-5 h-5" />}
          title="Настройте сборку через Docker"
        >
          <p className="text-stone-700 mb-4">
            Timeweb Cloud автоматически определит, что в репозитории есть{" "}
            <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">Dockerfile</code>,
            и предложит использовать его для сборки. Проверьте настройки:
          </p>
          <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-stone-100">
                <Row label="Тип приложения" value="Docker" />
                <Row label="Dockerfile" value="./Dockerfile" />
                <Row label="Контекст сборки" value="." />
                <Row label="Порт" value="3000" />
                <Row label="Тариф" value="Начальный (1 ГБ RAM)" />
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900">
              Если Timeweb предлагает «Node.js» вместо Docker — переключите на{" "}
              <strong>Docker</strong> вручную. В режиме Node.js используется{" "}
              <code className="font-mono text-xs">npm</code>, а проект требует{" "}
              <code className="font-mono text-xs">bun</code>. Только Docker.
            </p>
          </div>
          <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900 space-y-1">
              <p className="font-semibold">Важно: память при сборке</p>
              <p>
                Генерация 1400+ страниц каталога требует много памяти. В Dockerfile уже задано{" "}
                <code className="font-mono text-xs">NODE_OPTIONS=--max-old-space-size=4096</code>.
                Если сборка падает с ошибкой памяти — выберите тариф с 2 ГБ RAM или выше.
                После успешной сборки можно вернуться на более дешёвый тариф.
              </p>
            </div>
          </div>
        </Step>

        {/* Step 4 — Переменные окружения */}
        <Step
          number={4}
          icon={<KeyRound className="w-5 h-5" />}
          title="Добавьте переменные окружения"
        >
          <p className="text-stone-700 mb-4">
            В разделе <strong className="text-stone-900">«Переменные окружения»</strong>{" "}
            (или «Environment Variables») на странице приложения добавьте переменные для
            отправки заявок в Telegram:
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
            Можно добавить позже в настройках приложения.
          </p>
        </Step>

        {/* Step 5 — Запуск деплоя */}
        <Step
          number={5}
          icon={<Rocket className="w-5 h-5" />}
          title="Запустите деплой"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                Нажмите <strong className="text-stone-900">«Создать приложение»</strong>{" "}
                (или «Deploy»). Timeweb начнёт сборку Docker-образа —
                это занимает 5–15 минут: установка зависимостей через bun и генерация
                1400+ страниц каталога.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Следите за логами в разделе{" "}
                <strong className="text-stone-900">«Логи»</strong> (или «Deploy logs»).
                Когда увидите{" "}
                <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">
                  ▲ Next.js 16
                </code>{" "}
                и список маршрутов — сборка прошла успешно.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                Сайт откроется по адресу вида{" "}
                <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">
                  doors-spb.tw1.ru
                </code>{" "}
                (адрес выдаётся автоматически). Первый запрос может занять
                несколько секунд.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              <span>
                Все будущие{" "}
                <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-800 text-sm font-mono">
                  git push
                </code>{" "}
                в главную ветку GitHub будут автоматически запускать новый деплой —
                обновления публикуются сами.
              </span>
            </li>
          </ol>
        </Step>

        {/* Step 6 — Если что-то пошло не так */}
        <Step
          number={6}
          icon={<AlertCircle className="w-5 h-5" />}
          title="Если сборка падает"
        >
          <div className="space-y-4 text-stone-700">
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">«bun: not found» или «npm ERR»</p>
              <p className="text-sm">
                Приложение собирается в режиме Node.js вместо Docker. В настройках
                приложения переключите тип на <strong className="text-stone-900">«Docker»</strong> и
                запустите пересборку.
              </p>
            </div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">«JavaScript heap out of memory»</p>
              <p className="text-sm">
                Генерация 1400+ страниц требует много памяти. В Dockerfile уже задано{" "}
                <code className="font-mono text-xs">--max-old-space-size=4096</code>.
                Если сборка всё равно падает — выберите тариф с 2 ГБ RAM или выше.
                После первой успешной сборки можно снизить тариф — сайт будет работать
                и на 512 МБ, дополнительная память нужна только для сборки.
              </p>
            </div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">«Cannot find module 'xlsx'» или «adm-zip»</p>
              <p className="text-sm">
                Эти пакеты иногда не входят в сборку. Убедитесь, что в{" "}
                <code className="font-mono text-xs">package.json</code> они указаны в{" "}
                <code className="font-mono text-xs">dependencies</code>, а не в{" "}
                <code className="font-mono text-xs">devDependencies</code>. Запустите{" "}
                <code className="font-mono text-xs">git push</code> заново после исправления.
              </p>
            </div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4">
              <p className="font-semibold text-stone-900 mb-2">Сайт не открывается по адресу</p>
              <p className="text-sm">
                Проверьте, что в настройках приложения указан порт{" "}
                <code className="font-mono text-xs">3000</code> (в Dockerfile он уже задан).
                В разделе «Логи» посмотрите последние строки — если сервер запустился,
                но порт не проброшен, измените настройку порта на{" "}
                <code className="font-mono text-xs">3000</code>.
              </p>
            </div>
          </div>
        </Step>

        {/* Step 7 — Свой домен */}
        <Step
          number={7}
          icon={<Globe className="w-5 h-5" />}
          title="Подключите свой домен (опционально)"
        >
          <ol className="space-y-3 text-stone-700">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                В настройках приложения откройте{" "}
                <strong className="text-stone-900">«Домены»</strong> (или «Custom Domains») →{" "}
                <strong className="text-stone-900">«Добавить домен»</strong>.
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
                Timeweb покажет DNS-записи. Добавьте их в панели регистратора домена:
                A-запись с IP-адресом Timeweb и/или CNAME на адрес вашего приложения.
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
        </Step>

        {/* Альтернатива */}
        <div className="rounded-xl bg-stone-100 border border-stone-200 p-5">
          <h3 className="font-semibold text-stone-900 mb-2">
            Если Timeweb не подошёл — другие российские сервисы
          </h3>
          <ul className="space-y-1.5 text-sm text-stone-700">
            <li>
              <strong>Selectel</strong> (selectel.ru) — облачная платформа, Docker-контейнеры,
              оплата российскими картами. Сложнее в настройке.
            </li>
            <li>
              <strong>Aeza</strong> (aeza.net) — облачный хостинг с Docker, оплата картами РФ
              и криптовалютой.
            </li>
            <li>
              <strong>VPS на Timeweb / Beget / RuVDS</strong> — арендуйте виртуальный сервер
              (~200 ₽/мес), установите Docker вручную и запустите{" "}
              <code className="font-mono text-xs">docker build</code> +{" "}
              <code className="font-mono text-xs">docker run</code>. Самый дешёвый, но
              требует работы с командной строкой.
            </li>
          </ul>
        </div>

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
              <span>Dockerfile настроен и готов к сборке</span>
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
