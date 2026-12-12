import { EmptyState, PageHeader } from '@/components/common/UI';

export function AdminUsers() {
  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Foydalanuvchilar boshqaruvi"
        subtitle="Talabalar, o‘qituvchilar va administratorlar ro‘yxati"
      />

      <EmptyState title="Foydalanuvchilar API endpointi mavjud emas" description="Backend schema’da admin foydalanuvchilar ro‘yxati endpointi yo‘q. Mock ma’lumotlar olib tashlandi; endpoint qo‘shilgach bu sahifa real ma’lumot bilan to‘ladi." />
    </div>
  );
}
