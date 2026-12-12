import { EmptyState, PageHeader } from '@/components/common/UI';

export function AdminAcademic() {
  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Guruhlar va Yo‘nalishlar" subtitle="O‘quv guruhlari va yo‘nalishlar ma’lumotlari" />
      <EmptyState title="Akademik API endpointi mavjud emas" description="Backend schema’da guruhlar va yo‘nalishlar endpointi yo‘q. Mock ma’lumotlar olib tashlandi; API qo‘shilgach sahifa real ma’lumot bilan ishlaydi." />
    </div>
  );
}
