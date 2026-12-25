import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PortfolioHome } from './pages/PortfolioHome';
import { ExperiencePage } from './pages/ExperiencePage';
import { EducationDocumentPage, EducationPage } from './pages/EducationPage';
import { ProjectsPage, ProjectStudyPage } from './pages/ProjectsPage';
import { ExploreRedirect, LegacyRedirect, ProjectSubpageRedirect } from './pages/ProjectDemo';
import { ContactPage } from './pages/ContactPage';
import { Analytics } from './components/Analytics';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <Analytics />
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
          <Route path="/projects/:projectId/*" element={<ProjectSubpageRedirect />} />
          <Route path="/explore/*" element={<ExploreRedirect />} />
          <Route path="/demos" element={<LegacyRedirect section="demos" />} />
          <Route path="/learning" element={<LegacyRedirect section="learning" />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
