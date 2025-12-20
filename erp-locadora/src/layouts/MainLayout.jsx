import styled from 'styled-components';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CarFront, 
  Users, 
  CalendarDays, 
  Settings, 
  LogOut,
  UserCircle
} from 'lucide-react'; // Ícones profissionais

// -- Estilos --
const Container = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #09090b;
`;

const Sidebar = styled.aside`
  width: 260px;
  background-color: #09090b;
  border-right: 1px solid #27272a; /* Borda sutil */
  display: flex;
  flex-direction: column;
  padding: 24px;
  flex-shrink: 0;
`;

const LogoArea = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 40px;
  color: white;
  font-weight: bold;
  font-size: 1.2rem;
  padding-left: 8px;

  svg { color: white; }
`;

const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
`;

// O Link agora muda de cor se estiver ativo (Estilo da imagem)
const NavItem = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.2s;
  
  /* Lógica de Cores: Se ativo = Branco com texto preto. Se inativo = Cinza com hover claro */
  background-color: ${props => props.$active ? '#ffffff' : 'transparent'};
  color: ${props => props.$active ? '#000000' : '#a1a1aa'};

  &:hover {
    background-color: ${props => props.$active ? '#ffffff' : '#27272a'};
    color: ${props => props.$active ? '#000000' : '#ffffff'};
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

const UserArea = styled.div`
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid #27272a;
  display: flex;
  align-items: center;
  gap: 12px;
  
  .info {
    display: flex;
    flex-direction: column;
    h4 { color: white; font-size: 0.9rem; }
    span { color: #a1a1aa; font-size: 0.75rem; }
  }
`;

const MainContent = styled.main`
  flex: 1;
  overflow-y: auto;
  padding: 32px;
  background-color: #09090b; /* Garante fundo preto */
`;

export default function MainLayout() {
  const location = useLocation(); // Para saber em qual página estamos

  // Função auxiliar para verificar ativo
  const isActive = (path) => location.pathname === path;

  return (
    <Container>
      <Sidebar>
        <LogoArea>
          <CarFront size={28} strokeWidth={2.5} />
          CarRental Pro
        </LogoArea>

        <NavList>
          <NavItem to="/" $active={isActive('/')}>
            <LayoutDashboard /> Dashboard
          </NavItem>
          
          <NavItem to="/carros" $active={isActive('/carros')}>
            <CarFront /> Carros
          </NavItem>

          <NavItem to="/alugueis" $active={isActive('/alugueis')}>
            <CalendarDays /> Aluguéis
          </NavItem>

          {/* Agora aponta para o link certo e sem bloqueio */}
          <NavItem to="/clientes" $active={isActive('/clientes')}>
            <Users /> Clientes
          </NavItem>
          <NavItem to="#" onClick={e => e.preventDefault()}>
            <Settings /> Configurações
          </NavItem>
        </NavList>

        <UserArea>
          <div style={{width: 35, height: 35, borderRadius: '50%', background: '#27272a', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <UserCircle size={20} color="#fff" />
          </div>
          <div className="info">
            <h4>Admin</h4>
            <span>admin@locadora.com</span>
          </div>
          <LogOut size={16} color="#71717a" style={{marginLeft: 'auto', cursor: 'pointer'}} />
        </UserArea>
      </Sidebar>
      
      <MainContent>
        <Outlet />
      </MainContent>
    </Container>
  );
}