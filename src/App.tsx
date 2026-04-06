import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { BattlePage } from './presentation/components/features/battle/BattlePage'
import { InventoryPage } from './presentation/components/features/inventory/InventoryPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BattlePage />} />
        <Route path="/workshop" element={<InventoryPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App