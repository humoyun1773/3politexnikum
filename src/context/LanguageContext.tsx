import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LanguageEnum } from '@/types';

type TranslationKey =
  | 'studentPortal'
  | 'teacherPortal'
  | 'adminPortal'
  | 'home'
  | 'schedule'
  | 'grades'
  | 'attendance'
  | 'assignments'
  | 'rating'
  | 'goals'
  | 'library'
  | 'announcements'
  | 'notifications'
  | 'profileSettings'
  | 'teacherClasses'
  | 'teacherAttendance'
  | 'teacherGrading'
  | 'settings'
  | 'adminOverview'
  | 'users'
  | 'academic'
  | 'announcementCenter'
  | 'libraryMedia'
  | 'systemSettings'
  | 'search'
  | 'logout'
  | 'cancel'
  | 'language';

const LANGUAGE_KEY = 'politex_language';

const translations: Record<LanguageEnum, Record<TranslationKey, string>> = {
  uz: {
    studentPortal: 'Talaba kabineti', teacherPortal: "O'qituvchi kabineti", adminPortal: 'Admin boshqaruv',
    home: 'Bosh sahifa', schedule: 'Dars jadvali', grades: 'Baholar', attendance: 'Davomat',
    assignments: 'Topshiriqlar', rating: 'Reyting', goals: 'Maqsadlar', library: 'Kutubxona',
    announcements: "E'lonlar", notifications: 'Bildirishnomalar', profileSettings: 'Profil & Sozlamalar',
    teacherClasses: 'Darslar va Guruhlar', teacherAttendance: 'Davomat nazorati',
    teacherGrading: 'Topshiriq & Baholash', settings: 'Sozlamalar', adminOverview: 'Umumiy statistika',
    users: 'Foydalanuvchilar', academic: 'Guruhlar va Fanlar', announcementCenter: "E'lonlar markazi",
    libraryMedia: 'Kutubxona & Media', systemSettings: 'Tizim sozlamalari', search: 'Qidirish...',
    logout: 'Tizimdan chiqish', cancel: 'Bekor qilish', language: 'Til',
  },
  ru: {
    studentPortal: 'Кабинет студента', teacherPortal: 'Кабинет преподавателя', adminPortal: 'Панель администратора',
    home: 'Главная', schedule: 'Расписание', grades: 'Оценки', attendance: 'Посещаемость',
    assignments: 'Задания', rating: 'Рейтинг', goals: 'Цели', library: 'Библиотека',
    announcements: 'Объявления', notifications: 'Уведомления', profileSettings: 'Профиль и настройки',
    teacherClasses: 'Занятия и группы', teacherAttendance: 'Контроль посещаемости',
    teacherGrading: 'Задания и оценки', settings: 'Настройки', adminOverview: 'Общая статистика',
    users: 'Пользователи', academic: 'Группы и предметы', announcementCenter: 'Центр объявлений',
    libraryMedia: 'Библиотека и медиа', systemSettings: 'Системные настройки', search: 'Поиск...',
    logout: 'Выйти из системы', cancel: 'Отмена', language: 'Язык',
  },
  en: {
    studentPortal: 'Student portal', teacherPortal: 'Teacher portal', adminPortal: 'Admin panel',
    home: 'Home', schedule: 'Schedule', grades: 'Grades', attendance: 'Attendance',
    assignments: 'Assignments', rating: 'Ranking', goals: 'Goals', library: 'Library',
    announcements: 'Announcements', notifications: 'Notifications', profileSettings: 'Profile & Settings',
    teacherClasses: 'Classes & Groups', teacherAttendance: 'Attendance control',
    teacherGrading: 'Assignments & Grading', settings: 'Settings', adminOverview: 'Overview',
    users: 'Users', academic: 'Groups & Subjects', announcementCenter: 'Announcement center',
    libraryMedia: 'Library & Media', systemSettings: 'System settings', search: 'Search...',
    logout: 'Log out', cancel: 'Cancel', language: 'Language',
  },
};

interface LanguageContextValue {
  language: LanguageEnum;
  setLanguage: (language: LanguageEnum) => void;
  t: (key: TranslationKey) => string;
}

const globalForLanguage = globalThis as unknown as {
  __politexLanguageContext?: React.Context<LanguageContextValue | undefined>;
};

const LanguageContext =
  globalForLanguage.__politexLanguageContext ??
  createContext<LanguageContextValue | undefined>(undefined);

if (!globalForLanguage.__politexLanguageContext) {
  globalForLanguage.__politexLanguageContext = LanguageContext;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageEnum>(() => {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return saved === 'ru' || saved === 'en' || saved === 'uz' ? saved : 'uz';
  });

  useEffect(() => {
    localStorage.setItem(LANGUAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: LanguageEnum) => setLanguageState(next), []);
  const t = useCallback((key: TranslationKey) => translations[language][key], [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

const FALLBACK_LANGUAGE: LanguageContextValue = {
  language: 'uz',
  setLanguage: () => {},
  t: (key) => translations.uz[key],
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  return context ?? FALLBACK_LANGUAGE;
}
