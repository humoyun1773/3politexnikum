import { Compass, GraduationCap, TrendingUp, Users } from 'lucide-react';
import { Badge, Card, PageHeader } from '@/components/common/UI';
import { AdminGroupRecord } from '@/types';

const GROUPS: AdminGroupRecord[] = [
  {
    id: 1,
    name: 'AT-21',
    direction: 'Axborot texnologiyalari',
    course: 2,
    studentsCount: 28,
    curator: 'Dilshod Rustamov',
    avgGrade: 4.5,
    attendancePercent: 94,
  },
  {
    id: 2,
    name: 'DI-19',
    direction: 'Dasturiy injiniring',
    course: 3,
    studentsCount: 24,
    curator: 'Boburjon Xolmatov',
    avgGrade: 4.3,
    attendancePercent: 91,
  },
  {
    id: 3,
    name: 'AT-22',
    direction: 'Axborot texnologiyalari',
    course: 1,
    studentsCount: 30,
    curator: 'Malika Usmonova',
    avgGrade: 4.7,
    attendancePercent: 96,
  },
  {
    id: 4,
    name: 'KI-20',
    direction: 'Kompyuter injiniringi',
    course: 2,
    studentsCount: 22,
    curator: 'Sardorbek Olimov',
    avgGrade: 4.1,
    attendancePercent: 88,
  },
];

export function AdminAcademic() {
  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Guruhlar va Yo'nalishlar"
        subtitle="Politexnikumdagi o'quv guruhlari, kuratorlar va o'zlashtirish ko'rsatkichlari"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {GROUPS.map((g) => (
          <Card key={g.id} className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {g.name}
                  </h3>
                  <p className="text-xs text-slate-500">{g.direction}</p>
                </div>
              </div>
              <Badge variant="indigo">{g.course}-kurs</Badge>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
              <div>
                <p className="flex items-center gap-1 text-slate-400">
                  <Users className="h-3.5 w-3.5" /> Talabalar
                </p>
                <p className="mt-1 font-bold text-slate-900 dark:text-white">
                  {g.studentsCount} nafar
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-slate-400">
                  <TrendingUp className="h-3.5 w-3.5" /> O'rtacha
                </p>
                <p className="mt-1 font-bold text-emerald-600">{g.avgGrade} ball</p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-slate-400">
                  <GraduationCap className="h-3.5 w-3.5" /> Davomat
                </p>
                <p className="mt-1 font-bold text-indigo-600">{g.attendancePercent}%</p>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guruh kuratori: <span className="font-semibold text-slate-700 dark:text-slate-200">{g.curator}</span>
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
