import styled from 'styled-components';
import { useData } from '../contexts/DataContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Car, Users, CalendarCheck, DollarSign, 
  ArrowUpRight, CheckCircle2, AlertCircle 
} from 'lucide-react';

// --- ESTILOS ---
const Container = styled.div` display: flex; flex-direction: column; gap: 24px; color: #e4e4e7; `;
const Header = styled.header` margin-bottom: 8px; h1 { font-size: 1.8rem; font-weight: 700; color: white; margin-bottom: 5px; } p { color: #a1a1aa; font-size: 0.95rem; } display: flex; justify-content: space-between; align-items: flex-end; `;
const ActionButton = styled.button` background: white; color: black; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; display: flex; align-items: center; gap: 8px; font-size: 0.9rem; &:hover { background: #f4f4f5; } `;
const KpiGrid = styled.div` display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; `;
const Card = styled.div` background-color: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; `;
const CardHeader = styled.div` display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; span { color: #a1a1aa; font-size: 0.85rem; font-weight: 500; } .icon-box { color: #a1a1aa; } `;
const CardValue = styled.div` font-size: 1.8rem; font-weight: 700; color: white; margin-bottom: 5px; `;
const CardFooter = styled.div` font-size: 0.8rem; color: #71717a; display: flex; align-items: center; gap: 5px; .green { color: #22c55e; display: flex; align-items: center; } `;
const ChartsGrid = styled.div` display: grid; grid-template-columns: 2fr 1fr; gap: 16px; @media (max-width: 1000px) { grid-template-columns: 1fr; } `;
const ChartCard = styled(Card)` height: 400px; h3 { font-size: 1rem; color: white; margin-bottom: 5px; } p { font-size: 0.85rem; color: #a1a1aa; margin-bottom: 20px; } `;
const BottomGrid = styled.div` display: grid; grid-template-columns: 1fr 1fr; gap: 16px; `;
const ListItem = styled.div` display: flex; align-items: start; gap: 12px; padding: 12px 0; border-bottom: 1px solid #27272a; &:last-child { border-bottom: none; } .icon-circle { width: 36px; height: 36px; border-radius: 50%; background: #27272a; display: flex; align-items: center; justifyContent: center; color: white; } .content { flex: 1; h4 { color: white; font-size: 0.9rem; margin-bottom: 2px; } p { color: #a1a1aa; font-size: 0.8rem; } } .time { font-size: 0.75rem; color: #71717a; } `;

// --- DADOS MOCKADOS (Visual) ---
const dataReceita = [
  { name: 'Jan', total: 1200 }, { name: 'Fev', total: 1800 },
  { name: 'Mar', total: 2200 }, { name: 'Abr', total: 3500 },
  { name: 'Mai', total: 4800 }, { name: 'Jun', total: 6000 },
];
const COLORS = ['#ffffff', '#b91c1c', '#52525b'];

export default function Dashboard() {
  // AQUI ESTAVA O ERRO: Usamos 'cars' e 'rentals' agora, não 'carros' e 'alugueis'
  const { cars, rentals, clients } = useData();

  // Cálculos com os novos nomes
  const totalCarros = cars?.length || 0;
  
  // Status agora é minúsculo ('alugado')
  const carrosAlugados = cars?.filter(c => c.status === 'alugado').length || 0;
  const carrosDisponiveis = totalCarros - carrosAlugados;
  
  // Valor agora é 'valorTotal'
  const receitaAtual = rentals?.reduce((acc, curr) => acc + (curr.valorTotal || 0), 0) || 0;
  const alugueisAtivos = rentals?.filter(r => r.status === 'ativo').length || 0;

  const dataStatus = [
    { name: 'Disponíveis', value: carrosDisponiveis },
    { name: 'Alugados', value: carrosAlugados },
    { name: 'Manutenção', value: 0 },
  ];

  return (
    <Container>
      <Header>
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral do seu negócio de locação de veículos</p>
        </div>
        <ActionButton>+ Ações Rápidas</ActionButton>
      </Header>

      <KpiGrid>
        <Card>
          <CardHeader><span>Total de Carros</span><Car size={18} className="icon-box" /></CardHeader>
          <CardValue>{totalCarros}</CardValue>
          <CardFooter><span className="green"><ArrowUpRight size={14}/> +12%</span> vs mês anterior</CardFooter>
        </Card>

        <Card>
          <CardHeader><span>Clientes Ativos</span><Users size={18} className="icon-box" /></CardHeader>
          {/* Agora pegamos clients.length */}
          <CardValue>{clients?.length || 0}</CardValue> 
          <CardFooter><span className="green"><ArrowUpRight size={14}/> +8%</span> vs mês anterior</CardFooter>
        </Card>

        <Card>
          <CardHeader><span>Aluguéis Ativos</span><CalendarCheck size={18} className="icon-box" /></CardHeader>
          <CardValue>{alugueisAtivos}</CardValue>
          <CardFooter><span className="green"><ArrowUpRight size={14}/> +23%</span> vs mês anterior</CardFooter>
        </Card>

        <Card>
          <CardHeader><span>Receita Total</span><DollarSign size={18} className="icon-box" /></CardHeader>
          <CardValue>R$ {receitaAtual.toFixed(0)}</CardValue>
          <CardFooter><span className="green"><ArrowUpRight size={14}/> +15%</span> aluguéis finalizados</CardFooter>
        </Card>
      </KpiGrid>

      <ChartsGrid>
        <ChartCard>
          <div><h3>Receita Mensal</h3><p>Evolução da receita nos últimos 6 meses</p></div>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={dataReceita}>
              <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$${value}`} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '6px' }} itemStyle={{ color: '#fff' }} cursor={{fill: '#27272a'}} />
              <Bar dataKey="total" fill="#ffffff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard>
          <div><h3>Status da Frota</h3><p>Distribuição dos veículos por status</p></div>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie data={dataStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                {dataStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #27272a' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{display: 'flex', justifyContent: 'center', gap: 15, fontSize: '0.8rem', color: '#a1a1aa'}}>
             <span style={{display: 'flex', alignItems: 'center', gap: 5}}><div style={{width: 8, height: 8, background: '#fff', borderRadius: '50%'}}></div> Disponível</span>
             <span style={{display: 'flex', alignItems: 'center', gap: 5}}><div style={{width: 8, height: 8, background: '#b91c1c', borderRadius: '50%'}}></div> Alugado</span>
          </div>
        </ChartCard>
      </ChartsGrid>

      <BottomGrid>
        <Card>
          <div style={{marginBottom: 15}}><h3 style={{fontSize: '1rem', color: 'white'}}>Atividade Recente</h3><p style={{fontSize: '0.85rem', color: '#a1a1aa'}}>Últimas ações no sistema</p></div>
          <ListItem>
            <div className="icon-circle"><CalendarCheck size={18}/></div>
            <div className="content"><h4>Novo aluguel registrado</h4><p>Sistema operando</p></div>
            <span className="time">Agora</span>
          </ListItem>
        </Card>
        <Card>
          <div style={{marginBottom: 15}}><h3 style={{fontSize: '1rem', color: 'white'}}>Próximas Devoluções</h3><p style={{fontSize: '0.85rem', color: '#a1a1aa'}}>Acompanhe os prazos</p></div>
          <ListItem>
            <div className="icon-circle" style={{background: '#27272a', color: '#ef4444'}}><AlertCircle size={18}/></div>
            <div className="content"><h4>Sem devoluções urgentes</h4><p>Tudo em dia</p></div>
          </ListItem>
        </Card>
      </BottomGrid>
    </Container>
  );
}