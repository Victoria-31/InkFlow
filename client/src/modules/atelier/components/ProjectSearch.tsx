import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

type ProjectSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

export function ProjectSearch({ value, onChange }: ProjectSearchProps) {
  const { t } = useTranslation();

  return (
    <div className="relative w-full sm:w-64">
      <Label htmlFor="project-search" className="sr-only">
        {t('board.search')}
      </Label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        id="project-search"
        type="search"
        value={value}
        placeholder={t('board.search')}
        onChange={(event) => onChange(event.target.value)}
        className="bg-card pl-9"
      />
    </div>
  );
}
