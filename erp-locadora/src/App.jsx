import { BrowserRouter, Routes, Route } from 'react-router-dom';
import GlobalStyle from './styles/GlobalStyles';
import MainLayout from './layouts/MainLayout';
import { DataProvider } from './contexts/DataContext';

// Importando as páginas
import Dashboard from './pages/Dashboard';
import Carros from './pages/Carros';
import Alugueis from './pages/Alugueis';
import Clientes from './pages/Clientes'; // <--- 1. Importe aqui

function App() {
  return (
    <BrowserRouter>
      <DataProvider>
        <GlobalStyle />
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="carros" element={<Carros />} />
            <Route path="alugueis" element={<Alugueis />} />
            <Route path="clientes" element={<Clientes />} /> {/* <--- 2. Adicione aqui */}
          </Route>
        </Routes>
      </DataProvider>
    </BrowserRouter>
  );
}

export default App;