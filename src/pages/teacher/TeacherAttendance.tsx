import { useState } from 'react';
import { Check, Clock, Save, UserX } from 'lucide-react';
import { Avatar, Badge, Card, PageHeader } from '@/components/common/UI';
import { useToast } from '@/context/ToastContext';
import { AttendanceStatus } from '@/types';

interface StudentAttendanceRow {
  id: number;
  fullName: string;
  studentId: string;
  status: AttendanceStatus;
}

const INITIAL_ROSTER: StudentAttendanceRow[] = [
  { id: 1, fullName: 'Azizbek Karimov', studentId: '3PT-2101', status: 'present' },
  { id: 2, fullName: 'Madina Toshmatova', studentId: '3PT-2102', status: 'present' },
  { id: 3, fullName: 'Sardorbek Alimov', studentId: '3PT-2103', status: 'late' },
  { id: 4, fullName: 'Dilnoza Rahimova', studentId: '3PT-2104', status: 'present' },
  { id: 5, fullName: 'Jasurbek Tursunov', studentId: '3PT-2105', status: 'absent' },
  { id: 6, fullName: 'Shahnoza Ismoilova', studentId: '3PT-2106', status: 'present' },
];

export function TeacherAttendance() {
  const [group, setGroup] = useState('AT-21');
  const [roster, setRoster] = useState<StudentAttendanceRow[]>(INITIAL_ROSTER);
  const toast = useToast();

  const updateStatus = (id: number, status: AttendanceStatus) => {
    setRoster((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const handleSave = () => {
    const present = roster.filter((r) => r.status === 'present').length;
    toast.success(
      `${group} guruhi davomati saqlandi`,
      `${present}/${roster.length} nafar talaba keldi deb belgilandi.`
    );
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Davomat nazorati"
        subtitle="Guruh talabalari davomatini tezkor belgilash"
        actions={
          <>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="AT-21">AT-21 • Web dasturlash</option>
              <option value="DI-19">DI-19 • Ma'lumotlar bazasi</option>
              <option value="AT-22">AT-22 • React & TypeScript</option>
            </select>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Save className="h-4 w-4" />
              Saqlash
            </button>
          </>
        }
      />

      <Card className="overflow-hidden p-0">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {roster.map((student) => (
            <div
              key={student.id}
              className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <Avatar name={student.fullName} size="sm" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {student.fullName}
                  </p>
                  <p className="text-xs text-slate-500">{student.studentId}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateStatus(student.id, 'present')}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    student.status === 'present'
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" /> Keldi
                </button>
                <button
                  onClick={() => updateStatus(student.id, 'late')}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    student.status === 'late'
                      ? 'bg-amber-500 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" /> Kechikdi
                </button>
                <button
                  onClick={() => updateStatus(student.id, 'absent')}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    student.status === 'absent'
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <UserX className="h-3.5 w-3.5" /> Kelmadi
                </button>
                <Badge
                  variant={
                    student.status === 'present'
                      ? 'emerald'
                      : student.status === 'late'
                        ? 'amber'
                        : 'rose'
                  }
                  className="hidden sm:inline-flex"
                >
                  {student.status === 'present'
                    ? 'Keldi'
                    : student.status === 'late'
                      ? 'Kechikdi'
                      : 'Qoldirdi'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
