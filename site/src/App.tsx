import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PortfolioHome } from './pages/PortfolioHome';
import { ExperiencePage } from './pages/ExperiencePage';
import { EducationDocumentPage, EducationPage } from './pages/EducationPage';
import { ProjectsPage, ProjectStudyPage } from './pages/ProjectsPage';
import { ExplorePage, ExploreLegacyRedirect } from './pages/ExplorePage';
import { ContactPage } from './pages/ContactPage';
import { CloudflareAnalytics } from './components/CloudflareAnalytics';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <CloudflareAnalytics />
      <Layout>
        <Routes>
          <Route path="/" element={<PortfolioHome />} />
          <Route path="/about" element={<Navigate to="/" replace />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/education/mcs-portfolio" element={<EducationDocumentPage id="mcs-portfolio" />} />
          <Route path="/education/big-data" element={<EducationDocumentPage id="big-data-cert" />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectStudyPage />} />
          <Route path="/explore/*" element={<ExplorePage />} />
          <Route path="/demos" element={<ExploreLegacyRedirect section="demos" />} />
          <Route path="/learning" element={<ExploreLegacyRedirect section="learning" />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
