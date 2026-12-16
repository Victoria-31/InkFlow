import { Route } from 'react-router';
import { ArtistPage } from './pages/ArtistPage';
import { LegalPage } from './pages/LegalPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProjectRequestPage } from './pages/ProjectRequestPage';

export const publicRoutes = (
  <>
    <Route path="legal" element={<LegalPage />} />
    <Route path="privacy" element={<PrivacyPage />} />
    <Route path=":username" element={<ArtistPage />} />
    <Route path=":username/request" element={<ProjectRequestPage />} />
  </>
);
