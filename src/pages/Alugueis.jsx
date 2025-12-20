import { useState } from 'react';
import styled from 'styled-components';
import { useData } from '../contexts/DataContext';
import { Plus, Eye, CheckCircle, XCircle, X } from 'lucide-react';

const Container = styled.div` display: flex; flex-direction: column; gap: 24px; color: #e4e4e7; `;
const Header = styled.div` display: flex; justify-content: space-between; align-items: flex-end; h1 { font-size: 1.8rem; font-weight: bold; color: white; } p { color: #a1a1aa; } `;
const Button = styled.button` background: white; color: black; border: none; padding: 10px 16px; border-radius: 6px; font-weight: 600; display: flex; align-items: center; gap: 8px; cursor: pointer; `;
const Table = styled.table` width: 100%; border-collapse: collapse; background: #09090b; border: 1px solid #27272a; border-radius: 8px; `;
const Th = styled.th` text-align: left; padding: 16px; border-bottom: 1px solid #27272a; color: #71717a; `;
const Td = styled.td` padding: 16px; border-bottom: 1px solid #27272a; font-size: 0.875rem; vertical-align: middle; `;
const Badge = styled.span` padding: 4px 10px; border-radius: 99px; font-size: 0.75rem; font-weight: 600; background: ${p => p.bg}; color: ${p => p.c}; border: 1px solid ${p => p.b || 'transparent'}; `;
const IconButton = styled.button` background: transparent; border: none; color: #71717a; padding: 6px; cursor: pointer; &:hover { color: white; } `;

// Tabs
const TabsList = styled.div` display: flex; gap: 5px; border-bottom: 1px solid #27272a; margin-bottom: 10px; `;
const Tab = styled.button` background: ${p => p.active ? '#27272a' : 'transparent'}; color: ${p => p.active ? 'white' : '#71717a'}; padding: 8px 16px; border: none; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 500; `;

// Modal
const Overlay = styled.div` position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 50; `;
const Modal = styled.div` background: #18181b; border: 1px solid #27272a; border-radius: 12px; width: 500px; padding: 24px; `;
const FormGroup = styled.div` margin-bottom: 16px; label { display: block; color: #a1a1aa; margin-bottom: 6px; } input, select { width: 100%; background: #09090b; border: 1px solid #27272a; padding: 10px; border-radius: 6px; color: white; outline: none; } `;
const TotalBox = styled.div` background: #27272a; padding: 15px; border-radius: 8px; margin-top: 20px; display: flex; justify-content: space-between; align-items: center; font-weight: bold; font-size: 1.1rem; `;

export default function Alugueis() {
  const { rentals, clients, cars, addRental, updateRental } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'finished'

  const [formData, setFormData] = useState({ clienteId: "", carroId: "", dataRetirada: "", dataDevolucao: "", observacoes: "" });

  // Filtros
  const filteredRentals = rentals.filter(r => activeTab === 'active' ? r.status === 'ativo' : (r.status === 'finalizado' || r.status === 'cancelado'));
  const availableCars = cars.filter(c => c.status === 'disponivel');

  // Cálculo de total ao vivo (Logica do rental-form.tsx)
  const calculateTotal = () => {
    if (!formData.carroId || !formData.dataRetirada || !formData.dataDevolucao) return 0;
    const carro = cars.find(c => c.id === Number(formData.carroId));
    if(!carro) return 0;
    
    const start = new Date(formData.dataRetirada);
    const end = new Date(formData.dataDevolucao);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 0;
    
    // Preço do Backend vem como 'valorDiaria', mas as vezes 'diaria'.
    const price = carro.valorDiaria || carro.diaria || 0;
    return price * diffDays;
  };

  const handleSubmit = async () => {
    if (!formData.clienteId || !formData.carroId) return alert("Preencha tudo!");
    
    await addRental({
      ...formData,
      valorTotal: calculateTotal()
    });
    setIsFormOpen(false);
    setFormData({ clienteId: "", carroId: "", dataRetirada: "", dataDevolucao: "", observacoes: "" });
  };

  const handleStatusChange = async (rental, newStatus) => {
    if(confirm(`Deseja marcar como ${newStatus}?`)) {
      await updateRental(rental.id, { status: newStatus });
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('pt-BR');

  return (
    <Container>
      <Header>
        <div><h1>Aluguéis</h1><p>Gerencie os contratos</p></div>
        <Button onClick={() => setIsFormOpen(true)}><Plus size={16} /> Novo Aluguel</Button>
      </Header>

      <TabsList>
        <Tab active={activeTab === 'active'} onClick={() => setActiveTab('active')}>Ativos</Tab>
        <Tab active={activeTab === 'finished'} onClick={() => setActiveTab('finished')}>Finalizados</Tab>
      </TabsList>

      <Table>
        <thead>
          <tr><Th>Cliente</Th><Th>Carro</Th><Th>Retirada</Th><Th>Devolução</Th><Th>Valor</Th><Th>Status</Th><Th style={{textAlign:'right'}}>Ações</Th></tr>
        </thead>
        <tbody>
          {filteredRentals.map(rental => {
            const cliente = clients.find(c => c.id === rental.clienteId); // Agora busca pelo ID
            const carro = rental.carro || cars.find(c => c.id === rental.carroId); // Pega do include ou busca local
            
            return (
              <tr key={rental.id}>
                <Td><strong>{cliente?.nome || 'Cliente Removido'}</strong></Td>
                <Td>
                  <div><strong>{carro?.marca} {carro?.modelo}</strong></div>
                  <div style={{color:'#71717a', fontSize:'0.75rem'}}>{carro?.placa}</div>
                </Td>
                <Td>{formatDate(rental.dataRetirada)}</Td>
                <Td>{formatDate(rental.dataDevolucao)}</Td>
                <Td>R$ {rental.valorTotal?.toFixed(2)}</Td>
                <Td>
                  <Badge 
                    bg={rental.status === 'ativo' ? 'white' : 'transparent'} 
                    c={rental.status === 'ativo' ? 'black' : '#a1a1aa'}
                    b={rental.status === 'ativo' ? 'transparent' : '#27272a'}
                  >
                    {rental.status}
                  </Badge>
                </Td>
                <Td style={{textAlign:'right'}}>
                  <IconButton><Eye size={16}/></IconButton>
                  {rental.status === 'ativo' && (
                    <>
                      <IconButton onClick={() => handleStatusChange(rental, 'finalizado')} title="Finalizar"><CheckCircle size={16}/></IconButton>
                      <IconButton onClick={() => handleStatusChange(rental, 'cancelado')} title="Cancelar"><XCircle size={16}/></IconButton>
                    </>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {isFormOpen && (
        <Overlay onClick={() => setIsFormOpen(false)}>
          <Modal onClick={e => e.stopPropagation()}>
            <div style={{display:'flex', justifyContent:'space-between', marginBottom: 20}}>
              <h2>Novo Aluguel</h2>
              <IconButton onClick={() => setIsFormOpen(false)}><X size={20}/></IconButton>
            </div>
            
            <FormGroup><label>Cliente</label>
              <select value={formData.clienteId} onChange={e => setFormData({...formData, clienteId: e.target.value})}>
                <option value="">Selecione...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </FormGroup>

            <FormGroup><label>Carro Disponível</label>
              <select value={formData.carroId} onChange={e => setFormData({...formData, carroId: e.target.value})}>
                <option value="">Selecione...</option>
                {availableCars.map(c => <option key={c.id} value={c.id}>{c.modelo} - {c.placa} (R$ {c.valorDiaria || c.diaria})</option>)}
              </select>
            </FormGroup>

            <div style={{display:'flex', gap:10}}>
              <FormGroup style={{flex:1}}><label>Retirada</label><input type="date" value={formData.dataRetirada} onChange={e => setFormData({...formData, dataRetirada: e.target.value})} /></FormGroup>
              <FormGroup style={{flex:1}}><label>Devolução</label><input type="date" value={formData.dataDevolucao} onChange={e => setFormData({...formData, dataDevolucao: e.target.value})} /></FormGroup>
            </div>

            <TotalBox>
              <span>Total Estimado:</span>
              <span>R$ {calculateTotal().toFixed(2)}</span>
            </TotalBox>

            <div style={{display:'flex', justifyContent:'flex-end', marginTop: 20}}>
              <Button onClick={handleSubmit}>Confirmar Aluguel</Button>
            </div>
          </Modal>
        </Overlay>
      )}
    </Container>
  );
}