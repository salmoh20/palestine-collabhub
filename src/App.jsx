import { Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import HomePage from './pages/HomePage'
import AddBusinessPage from './pages/AddBusinessPage'
import EditRequestPage from './pages/EditRequestPage'

function App() {
  return (
    <LanguageProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/add" element={<AddBusinessPage />} />
        <Route path="/edit" element={<EditRequestPage />} />
      </Routes>
    </LanguageProvider>
  )
}

export default App
