import { useEffect, useState } from 'react';
import { BookOpen, Calendar, CalendarDays, Clock, Layers, MapPin, User } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, SkeletonCard } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { getApiErrorMessage, scheduleService } from '@/services';
import { Lesson } from '@/types';
import { formatTimeShort, WEEKDAYS_UZ } from '@/utils/format';

export function StudentSchedule() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedWeekday, setSelectedWeekday] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const nextLesson = (() => {
    if (!lessons.length) return null;
    const jsDay = new Date().getDay();
    const todayWeekday = jsDay === 0 ? 7 : jsDay;
    const nowTime = new Date().toTimeString().slice(0, 5);
    return (
      lessons.find(
        (l) => Number(l.weekday) === todayWeekday && formatTimeShort(l.end_time) > nowTime
      ) ||
      lessons.find((l) => Number(l.weekday) >= todayWeekday) ||
      lessons[0]
    );
  })();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const weekData =
          selectedWeekday === 'all'
            ? await scheduleService.getWeekSchedule()
            : await scheduleService.getSchedule(selectedWeekday);
        if (!mounted) return;
        setLessons(weekData);
      } catch (err) {
        if (mounted) {
          toast.error('Dars jadvalini yuklashda xatolik', getApiErrorMessage(err));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [selectedWeekday, toast]);

  const grouped = lessons.reduce<Record<number, Lesson[]>>((acc, lesson) => {
    const day = Number(lesson.weekday) || 1;
    if (!acc[day]) acc[day] = [];
    acc[day].push(lesson);
    return acc;
  }, {});

  const sortedDays = Object.keys(grouped)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Dars jadvali"
        subtitle="Haftalik darslar, xonalar va o'qituvchilar bo'yicha to'liq jadval"
        icon={<CalendarDays className="h-5 w-5" />}
        actions={
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setSelectedWeekday('all')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedWeekday === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Haftalik
            </button>
            {[1, 2, 3, 4, 5, 6].map((day) => (
              <button
                key={day}
                onClick={() => setSelectedWeekday(day)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedWeekday === day
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {WEEKDAYS_UZ[day].slice(0, 4)}
              </button>
            ))}
          </div>
        }
      />

      {nextLesson && (
        <Card className="border-indigo-200 bg-gradient-to-r from-indigo-50 to-sky-50 dark:border-indigo-500/30 dark:from-indigo-500/10 dark:to-sky-500/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-indigo-600 uppercase dark:text-indigo-400">
                  Navbatdagi dars
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {nextLesson.subject}
                </h3>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Badge variant="indigo">{nextLesson.weekday_name}</Badge>
              <Badge variant="sky">
                {formatTimeShort(nextLesson.start_time)} – {formatTimeShort(nextLesson.end_time)}
              </Badge>
              {nextLesson.room && <Badge variant="emerald">{nextLesson.room}-xona</Badge>}
            </div>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      ) : sortedDays.length === 0 ? (
        <EmptyState
          title="Darslar topilmadi"
          description="Tanlangan kun uchun dars jadvali hali kiritilmagan."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {sortedDays.map((day) => (
            <Card key={day}>
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  <CalendarDays className="h-4 w-4 text-indigo-500" />
                  {grouped[day][0]?.weekday_name || WEEKDAYS_UZ[day]}
                </h3>
                <Badge variant="neutral">{grouped[day].length} ta dars</Badge>
              </div>
              <div className="space-y-3">
                {grouped[day].map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="space-y-1">
                      <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                        {lesson.subject}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <User className="h-3.5 w-3.5" />
                        {lesson.teacher}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimeShort(lesson.start_time)} – {formatTimeShort(lesson.end_time)}
                      </p>
                    </div>
                    {lesson.room && (
                      <Badge variant="sky">
                        <MapPin className="h-3 w-3" /> {lesson.room}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
