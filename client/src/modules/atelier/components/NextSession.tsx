import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CalendarClock } from 'lucide-react';
import type { ArtistDashboard } from '@inkflow/shared';

export function NextSession({ appointment }: { appointment: NonNullable<ArtistDashboard['nextAppointment']> }) {
  const { t, i18n } = useTranslation();

  const when = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(appointment.date));

  return (
    <section
      aria-labelledby="next-session"
      className="relative flex items-center gap-4 rounded-xl border-l-3 border-l-success bg-card p-4 has-[a:hover]:bg-muted"
    >
      <CalendarClock aria-hidden="true" className="size-6 shrink-0 text-success" />
      <div className="flex flex-col">
        <h2 id="next-session" className="eyebrow">
          {t('dashboard.nextSession')}
        </h2>
        <p className="text-body font-semibold">
          <Link
            to={`/artist/projects/${appointment.projectId}`}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring"
          >
            {appointment.firstName} {appointment.lastName}
          </Link>
        </p>
        <p className="text-small text-muted-foreground">
          <time dateTime={appointment.date}>{when}</time>
        </p>
        <p className="text-small text-muted-foreground">
          {appointment.bodyArea}, {t('dashboard.sessionDuration', { minutes: appointment.durationMinutes })}
        </p>
      </div>
    </section>
  );
}
