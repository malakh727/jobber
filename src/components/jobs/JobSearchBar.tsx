import { Search, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';

interface JobSearchBarProps {
  keyword: string;
  location: string;
  onKeywordChange: (value: string) => void;
  onLocationChange: (value: string) => void;
}

export function JobSearchBar({ keyword, location, onKeywordChange, onLocationChange }: JobSearchBarProps) {
  const { t } = useTranslation();

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="flex flex-col gap-3 rounded-xl bg-dark-surface p-3 shadow-sm light:bg-white md:flex-row md:items-center"
    >
      <div className="flex-1">
        <TextField
          icon={<Search size={18} />}
          placeholder={t('jobs.searchPlaceholder')}
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          aria-label={t('jobs.searchPlaceholder')}
        />
      </div>
      <div className="md:w-64">
        <TextField
          icon={<MapPin size={18} />}
          placeholder={t('jobs.locationPlaceholder')}
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          aria-label={t('jobs.locationPlaceholder')}
        />
      </div>
      <Button type="submit" className="md:w-auto">
        {t('jobs.search')}
      </Button>
    </form>
  );
}
