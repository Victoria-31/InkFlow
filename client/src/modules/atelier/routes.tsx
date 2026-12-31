import { Navigate, Route } from 'react-router';
import { RequireAuth } from '@/components/RequireAuth';
import { ArtistLayout } from './components/ArtistLayout';
import { ArchivePage } from './pages/ArchivePage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectSheetPage } from './pages/ProjectSheetPage';
import { RequestDetailPage } from './pages/RequestDetailPage';

export const atelierRoutes = (
  <Route path="artist" element={<RequireAuth role="ARTIST" />}>
    <Route element={<ArtistLayout />}>
      <Route index element={<Navigate to="projects" replace />} />
      <Route path="projects" element={<DashboardPage />} />
      <Route path="requests/:id" element={<RequestDetailPage />} />
      <Route path="archive" element={<ArchivePage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="projects/:id" element={<ProjectSheetPage />} />
    </Route>
  </Route>
);
