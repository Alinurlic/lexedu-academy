import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui';
import { Logo } from '@/components/icons';
import { useAuth } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import { tr } from '@/i18n';
import { LangSwitch } from '@/components/LangSwitch';

/**
 * Открытая главная страница для гостей и поисковых систем: что такое LexEdu Academy и как начать.
 * Вошедший ученик сразу попадает в кабинет.
 */

/** Структура пробного ЕНТ — как в регламенте (меняется в админ-панели, здесь — формат по умолчанию). */
const ENT_BLOCKS: [string, number, number][] = [
  ['История Казахстана', 20, 20],
  ['Математическая грамотность', 10, 10],
  ['Грамотность чтения', 10, 10],
  ['Профильный предмет 1', 40, 50],
  ['Профильный предмет 2', 40, 50],
];

const FEATURES: [string, string][] = [
  ['Пробные экзамены', 'Полный ЕНТ по регламенту: 5 блоков, 120 заданий, 240 минут. Можно сдать один предмет или собрать свой вариант. Для тех, кто поступает за рубеж, есть Digital SAT.'],
  ['20 000+ заданий', 'Все предметы ЕНТ на русском и казахском. Часть заданий взята из открытого датасета KazMMLU — у каждого указан первоисточник.'],
  ['Тетрадь ошибок', 'Каждый неверный ответ сохраняется. Задание уходит из тетради, когда ты решишь его правильно несколько раз подряд.'],
  ['Помощник Lexi', 'Объясняет решение по шагам и подсказывает, что повторить. Он работает на ИИ и может ошибаться — у каждого задания есть кнопка «Сообщить об ошибке».'],
];

const FAQ: [string, string][] = [
  ['Это бесплатно?', 'Да. Регистрация, практика, пробные экзамены и Lexi доступны бесплатно. У ИИ есть дневной лимит запросов, чтобы его хватало всем.'],
  ['Это официальные задания ЕНТ?', 'Нет. Задания либо написаны для LexEdu, либо взяты из открытого научного датасета KazMMLU с указанием первоисточника. Формат пробных экзаменов повторяет регламент, но задания не являются официальными заданиями НЦТ или College Board.'],
  ['Можно готовиться на казахском?', 'Да. В анкете выбери язык сдачи ЕНТ — «Қазақ тілі»: практика и пробные экзамены будут на казахском. Интерфейс тоже переключается на казахский — кнопка «ҚАЗ» вверху страницы.'],
  ['Зачем подтверждать email?', 'Так мы защищаем платформу от пустых и фейковых аккаунтов, а ты сможешь восстановить пароль и не потеряешь прогресс.'],
  ['Работает на телефоне?', 'Да, сайт адаптирован для телефона и планшета. Прогресс сохраняется в аккаунте и доступен с любого устройства.'],
];

/** Пример задания на первом экране: так выглядит карточка в практике. */
function SampleQuestion() {
  const options = ['1456 год', '1465 год', '1511 год', '1731 год'];
  const right = 1;
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="rounded-xl border bg-card p-5 shadow-[0_1px_0_hsl(var(--border)),0_12px_32px_-18px_hsl(var(--foreground)/0.25)]">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{tr('История Казахстана')}</span>
        <span className="tabular">{tr('Задание {0} из {1}', 7, 20)}</span>
      </div>
      <p className="mt-3 font-medium leading-snug">{tr('В каком году, по мнению большинства историков, образовалось Казахское ханство?')}</p>
      <div className="mt-4 space-y-2">
        {options.map((o, i) => {
          const done = picked !== null;
          const ok = done && i === right;
          const bad = done && i === picked && i !== right;
          return (
            <button
              key={o}
              type="button"
              disabled={done}
              onClick={() => setPicked(i)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                !done && 'hover:border-foreground/30',
                ok && 'border-success bg-success/10',
                bad && 'border-danger bg-danger/10',
              )}
            >
              <span className={cn('grid size-6 shrink-0 place-items-center rounded-md border text-xs font-medium', ok && 'border-success bg-success text-white', bad && 'border-danger bg-danger text-white')}>
                {ok ? <Check className="size-3.5" /> : 'ABCD'[i]}
              </span>
              {tr(o)}
            </button>
          );
        })}
      </div>
      <p className={cn('mt-4 text-sm', picked === null ? 'text-muted-foreground' : '')}>
        {picked === null
          ? tr('Выбери ответ — так работает практика на сайте.')
          : tr('Верно: 1465 год. Ханство основали Керей и Жанибек в долине реки Шу. Разбор ошибки сохранится в тетради.')}
      </p>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const auth = useAuth();
  const onboarded = useAppStore((s) => s.profile.onboarded);
  const [open, setOpen] = useState<number | null>(0);

  // вошедший ученик сразу идёт в кабинет
  useEffect(() => {
    if (isSupabaseConfigured && auth.ready && auth.userId) navigate('/', { replace: true });
  }, [auth.ready, auth.userId, navigate]);

  useEffect(() => {
    const prev = document.title;
    document.title = tr('LexEdu Academy — пробный ЕНТ онлайн с разбором ошибок');
    return () => {
      document.title = prev;
    };
  }, []);

  const start = () => navigate(isSupabaseConfigured ? '/login?mode=up' : onboarded === false ? '/onboarding' : '/');
  const login = () => navigate(isSupabaseConfigured ? '/login' : '/');
  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="ml-6 hidden items-center gap-5 text-sm text-muted-foreground md:flex" aria-label={tr('Разделы страницы')}>
            <a href="#/welcome" onClick={scrollTo('ent')} className="hover:text-foreground">
              {tr('Пробный ЕНТ')}
            </a>
            <a href="#/welcome" onClick={scrollTo('features')} className="hover:text-foreground">
              {tr('Что внутри')}
            </a>
            <a href="#/welcome" onClick={scrollTo('faq')} className="hover:text-foreground">
              {tr('Вопросы')}
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <LangSwitch variant="button" />
            <Button variant="ghost" size="sm" onClick={login}>
              {tr('Войти')}
            </Button>
            <Button size="sm" onClick={start}>
              {tr('Начать бесплатно')}
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Первый экран */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div>
            <p className="text-sm font-medium text-violet">{tr('Подготовка к ЕНТ · на русском и казахском')}</p>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.1] sm:text-5xl">{tr('Пробный ЕНТ с разбором каждой ошибки')}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {tr('120 заданий, 4 часа и подсчёт до 140 баллов — как на настоящем экзамене. После теста видно, какие темы проседают, а все неверные ответы собраны в тетради ошибок. Бесплатно.')}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" onClick={start}>
                {tr('Начать бесплатно')} <ArrowRight />
              </Button>
              <Button size="lg" variant="secondary" onClick={scrollTo('ent')}>
                {tr('Как устроен пробник')}
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">{tr('20 000+ заданий по всем предметам · история Казахстана, грамотности и 11 пар профильных предметов')}</p>
          </div>
          <SampleQuestion />
        </section>

        {/* Как устроен пробный ЕНТ */}
        <section id="ent" className="scroll-mt-20 border-y bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1fr_1.2fr]">
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">{tr('Как устроен пробный ЕНТ')}</h2>
              <p className="mt-3 text-muted-foreground">
                {tr('Формат повторяет регламент: те же блоки, время и правила подсчёта. В профильных предметах задания с несколькими ответами и на соответствие стоят 2 балла, при одной ошибке — 1 балл.')}
              </p>
              <p className="mt-3 text-muted-foreground">{tr('После экзамена — разбор каждого задания и сравнение с прошлыми попытками.')}</p>
            </div>
            <div className="overflow-hidden rounded-xl border bg-card">
              <table className="w-full text-sm">
                <thead className="border-b bg-secondary/60 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">{tr('Блок')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{tr('Заданий')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{tr('Баллов')}</th>
                  </tr>
                </thead>
                <tbody>
                  {ENT_BLOCKS.map(([name, q, p]) => (
                    <tr key={name} className="border-b last:border-0">
                      <td className="px-4 py-2.5">{tr(name)}</td>
                      <td className="px-4 py-2.5 text-right tabular">{q}</td>
                      <td className="px-4 py-2.5 text-right tabular">{p}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t bg-secondary/60 font-medium">
                  <tr>
                    <td className="px-4 py-2.5">{tr('Итого · 240 минут')}</td>
                    <td className="px-4 py-2.5 text-right tabular">120</td>
                    <td className="px-4 py-2.5 text-right tabular">140</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        {/* Что внутри */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold sm:text-3xl">{tr('Что внутри')}</h2>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {FEATURES.map(([title, text]) => (
              <div key={title} className="border-l-2 border-primary pl-4">
                <h3 className="font-semibold">{tr(title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tr(text)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Частые вопросы */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-16 sm:px-6">
          <h2 className="text-2xl font-semibold sm:text-3xl">{tr('Частые вопросы')}</h2>
          <div className="mt-6 divide-y border-y">
            {FAQ.map(([q, a], i) => (
              <div key={q}>
                <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-4 text-left font-medium">
                  {tr(q)}
                  <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open === i && 'rotate-180')} />
                </button>
                {open === i && <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{tr(a)}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* Призыв */}
        <section className="border-t bg-surface">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-12 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">{tr('Начни с короткой анкеты')}</h2>
              <p className="mt-1 text-muted-foreground">{tr('Экзамен, язык сдачи, текущий уровень и цель — это займёт минуту.')}</p>
            </div>
            <Button size="lg" onClick={start}>
              {tr('Начать бесплатно')} <ArrowRight />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© 2026 LexEdu Academy</span>
          <span>{tr('Часть заданий — из открытого датасета KazMMLU (MBZUAI, CC BY-NC 4.0) с указанием первоисточника.')}</span>
        </div>
      </footer>
    </div>
  );
}
