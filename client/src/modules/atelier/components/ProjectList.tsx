import type { ArtistProjectListItem } from '@inkflow/shared';
import { cn } from '@/utils/cn';
import { ProjectCard } from './ProjectCard';

type ProjectListProps = {
  projects: ArtistProjectListItem[];
  emptyText: string;
  className?: string;
};

export function ProjectList({ projects, emptyText, className }: ProjectListProps) {
  if (projects.length === 0) {
    return <p className="text-small text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
