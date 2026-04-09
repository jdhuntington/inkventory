import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Pens from './pages/Pens'
import PenDetail from './pages/PenDetail'
import PenForm from './pages/PenForm'
import Inks from './pages/Inks'
import InkDetail from './pages/InkDetail'
import InkForm from './pages/InkForm'
import Papers from './pages/Papers'
import PaperDetail from './pages/PaperDetail'
import PaperForm from './pages/PaperForm'
import CurrentlyInked from './pages/CurrentlyInked'
import FillHistory from './pages/FillHistory'
import FillForm from './pages/FillForm'
import FillEditForm from './pages/FillEditForm'
import WritingSamples from './pages/WritingSamples'
import WritingSampleDetail from './pages/WritingSampleDetail'
import Login from './pages/Login'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/pens" element={<Pens />} />
        <Route path="/pens/new" element={<PenForm />} />
        <Route path="/pens/:id" element={<PenDetail />} />
        <Route path="/pens/:id/edit" element={<PenForm />} />
        <Route path="/inks" element={<Inks />} />
        <Route path="/inks/new" element={<InkForm />} />
        <Route path="/inks/:id" element={<InkDetail />} />
        <Route path="/inks/:id/edit" element={<InkForm />} />
        <Route path="/papers" element={<Papers />} />
        <Route path="/papers/new" element={<PaperForm />} />
        <Route path="/papers/:id" element={<PaperDetail />} />
        <Route path="/papers/:id/edit" element={<PaperForm />} />
        <Route path="/inked" element={<CurrentlyInked />} />
        <Route path="/fills" element={<FillHistory />} />
        <Route path="/fills/new" element={<FillForm />} />
        <Route path="/fills/:id/edit" element={<FillEditForm />} />
        <Route path="/writing-samples" element={<WritingSamples />} />
        <Route path="/writing-samples/:id" element={<WritingSampleDetail />} />
        <Route path="/login" element={<Login />} />
      </Route>
    </Routes>
  )
}
