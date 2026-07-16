import { Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import HomePage from './pages/HomePage'
import AddBusinessPage from './pages/AddBusinessPage'
import EditRequestPage from './pages/EditRequestPage'
import BusinessDetailPage from './pages/BusinessDetailPage'

function App() {
  return (
    <LanguageProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/add" element={<AddBusinessPage />} />
        <Route path="/edit" element={<EditRequestPage />} />
        <Route path="/business/:id" element={<BusinessDetailPage />} />
      </Routes>
    </LanguageProvider>
  )
}

export default App
