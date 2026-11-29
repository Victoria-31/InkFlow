import { Route } from 'react-router';
import { InvitePage } from './pages/InvitePage';
import { LoginPage } from './pages/LoginPage';

export const authRoutes = (
  <>
    <Route path="login" element={<LoginPage />} />
    <Route path="invite/:token" element={<InvitePage />} />
  </>
);
