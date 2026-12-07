import { Clock, GraduationCap, MapPin, Users } from 'lucide-react';
import { Badge, Card, PageHeader } from '@/components/common/UI';
import { TeacherClassSummary } from '@/types';

const CLASSES: TeacherClassSummary[] = [
  {
    id: 1,
    groupName: 'AT-21',
    subject: 'Web dasturlash asoslari',
    room: '304-xona',
    studentsCount: 28,
    weekdayName: 'Dushanba',
    timeRange: '08:30 – 09:50',
    attendanceRate: 94,
  },
  {
    id: 2,
    groupName: 'DI-19',
    subject: "Ma'lumotlar bazasi",
    room: '212-xona',
    studentsCount: 24,
    weekdayName: 'Dushanba',
    timeRange: '10:00 – 11:20',
    attendanceRate: 91,
  },
  {
    id: 3,
    groupName: 'AT-22',
    subject: 'React & TypeScript',
    room: '308-xona',
    studentsCount: 26,
    weekdayName: 'Seshanba',
    timeRange: '11:30 – 12:50',
    attendanceRate: 96,
  },
  {
    id: 4,
    groupName: 'KI-20',
    subject: 'Algoritmlar va tuzilmalar',
    room: '105-xona',
    studentsCount: 22,
    weekdayName: 'Chorshanba',
    timeRange: '13:30 – 14:50',
    attendanceRate: 89,
  },
];

export function TeacherClasses() {
  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Darslar va Guruhlar"
        subtitle="O'qituvchiga biriktirilgan guruhlar, auditoriyalar va dars jadvali"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {CLASSES.map((cls) => (
          <Card key={cls.id} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {cls.subject}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Guruh: {cls.groupName}
                  </p>
                </div>
              </div>
              <Badge variant="emerald">{cls.attendanceRate}% davomat</Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>{cls.weekdayName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>{cls.room}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                <span>{cls.studentsCount} talaba</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
