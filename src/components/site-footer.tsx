import Link from "next/link";
import Image from "next/image";
import { DoorOpen, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-secondary/50">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2.5 text-primary">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <DoorOpen className="h-5 w-5" />
            </span>
            <span className="font-serif text-2xl font-semibold">ДВЕРИ СПб</span>
          </Link>
          <p className="text-sm text-muted-foreground">
            Интернет-магазин межкомнатных дверей. Официальный дилер фабрик «Браво» и
            «Аэлита»: каталог, замер, доставка и установка под ключ.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold">Каталог</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link className="hover:text-foreground" href="/catalog">
                Все двери
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/catalog?factory=bravo">
                Фабрика «Браво»
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/catalog?factory=aelita">
                Фабрика «Аэлита»
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/discounts">
                Скидки и акции
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold">Услуги</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link className="hover:text-foreground" href="/measure">
                Вызов замерщика
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/cart">
                Доставка и подъём
              </Link>
            </li>
            <li>
              <Link className="hover:text-foreground" href="/cart">
                Установка под ключ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold">Контакты</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a
                href="tel:+78000000000"
                className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5" />
                8 (800) 000-00-00
              </a>
            </li>
            <li>Ежедневно с 10:00 до 20:00</li>
            <li className="flex items-center gap-2">
              <Image
                src="/bravo-logo.svg"
                alt="Логотип Браво"
                width={60}
                height={20}
                className="h-5 w-auto rounded bg-white p-0.5 object-contain"
              />
              <a
                className="hover:text-foreground"
                href="https://dveri.com/"
                target="_blank"
                rel="noreferrer"
              >
                dveri.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Image
                src="/aelita-logo.png"
                alt="Логотип Аэлита"
                width={60}
                height={20}
                className="h-5 w-auto rounded bg-[#be0633] p-0.5 object-contain"
              />
              <a
                className="hover:text-foreground"
                href="https://aelita-doors.ru/"
                target="_blank"
                rel="noreferrer"
              >
                aelita-doors.ru
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/70 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} «ДВЕРИ СПб». Цены на сайте носят
        справочный характер.
      </div>
    </footer>
  );
}
