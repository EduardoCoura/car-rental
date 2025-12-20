import { useState } from 'react';
import styled from 'styled-components';
import { useData } from '../contexts/DataContext';
import { Plus, Pencil, Trash2, Search, X, AlertTriangle } from 'lucide-react';

// --- ESTILOS ---
const Container = styled.div` display: flex; flex-direction: column; gap: 24px; color: #e4e4e7; `;
const Header = styled.div` display: flex; justify-content: space-between; align-items: flex-end; h1 { font-size: 1.8rem; font-weight: bold; color: white; } p { color: #a1a1aa; } `;
const Button = styled.button` background: white; color: black; border: none; padding: 10px 16px; border-radius: 6px; font-weight: 600; display: flex; align-items: center; gap: 8px; cursor: pointer; &:hover { opacity: 0.9; } `;
const SearchBar = styled.div` display: flex; align-items: center; background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 10px 12px; width: 300px; svg { color: #71717a; margin-right: 10px; } input { background: transparent; border: none; color: white; width: 100%; outline: none; } `;
const Table = styled.table` width: 100%; border-collapse: collapse; background: #09090b; border: 1px solid #27272a; border-radius: 8px; `;
const Th = styled.th` text-align: left; padding: 16px; border-bottom: 1px solid #27272a; color: #71717a; font-size: 0.875rem; `;
const Td = styled.td` padding: 16px; border-bottom: 1px solid #27272a; font-size: 0.875rem; vertical-align: middle; `;
const IconButton = styled.button` background: transparent; border: none; color: #71717a; padding: 6px; cursor: pointer; &:hover { color: white; } `;

// MODAL
const Overlay = styled.div` position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 50; `;
const Modal = styled.div` background: #18181b; border: 1px solid #27272a; border-radius: 12px; width: 500px; padding: 24px; `;
const FormGroup = styled.div` margin-bottom: 16px; label { display: block; color: #a1a1aa; font-size: 0.875rem; margin-bottom: 6px; text-align: right; } input { width: 100%; background: #09090b; border: 1px solid #27272a; padding: 10px; border-radius: 6px; color: white; outline: none; } `;
const Grid = styled.div` display: grid; grid-template-columns: 1fr 3fr; gap: 15px; align-items: center; margin-bottom: 15px; label { margin: 0; } `;

export default function Clientes() {
  // Agora usamos os nomes em inglês do novo Contexto
  const { clients, rentals, addClient, updateClient, deleteClient } = useData();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Estado do Formulário
  const [formData, setFormData] = useState({ nome: '', cpf: '', telefone: '', email: '', endereco: '' });

  // Máscaras de Input (Copiadas do seu código)
  const formatCPF = (v) => v.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  const formatPhone = (v) => v.replace(/\D/g, "").replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");

  const openForm = (client = null) => {
    if (client) {
      setEditingClient(client);
      setFormData(client);
    } else {
      setEditingClient(null);
      setFormData({ nome: '', cpf: '', telefone: '', email: '', endereco: '' });
    }
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.nome || !formData.cpf || !formData.email) return alert('Preencha os campos obrigatórios!');
    
    if (editingClient) await updateClient(editingClient.id, formData);
    else await addClient(formData);
    
    setIsFormOpen(false);
  };

  const handleDelete = async (id) => {
    // Validação igual do seu código original: Não deletar se tiver aluguel ativo
    // rentals pode ser undefined se o fetch falhar, então usamos ?.
    const hasActiveRentals = rentals?.some(r => r.clienteId === id && r.status === 'ativo');
    
    if (hasActiveRentals) return alert("Erro: Cliente possui aluguéis ativos.");
    
    if(confirm("Tem certeza que deseja excluir este cliente?")) {
      await deleteClient(id);
    }
  };

  // Filtro de busca
  const filteredClients = clients?.filter(client => 
    client.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    client.cpf.includes(searchTerm) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getRentalsCount = (clientId) => rentals?.filter(r => r.clienteId === clientId).length || 0;

  return (
    <Container>
      <Header>
        <div><h1>Clientes</h1><p>Gerencie o cadastro de clientes</p></div>
        <Button onClick={() => openForm()}><Plus size={16} /> Novo Cliente</Button>
      </Header>

      <SearchBar>
        <Search size={16} />
        <input placeholder="Buscar cliente..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      </SearchBar>

      <Table>
        <thead>
          <tr><Th>Nome</Th><Th>CPF</Th><Th>Telefone</Th><Th>Email</Th><Th>Aluguéis</Th><Th style={{textAlign:'right'}}>Ações</Th></tr>
        </thead>
        <tbody>
          {filteredClients.map(client => (
            <tr key={client.id}>
              <Td><strong>{client.nome}</strong></Td>
              <Td style={{fontFamily: 'monospace'}}>{client.cpf}</Td>
              <Td>{client.telefone}</Td>
              <Td>{client.email}</Td>
              <Td>{getRentalsCount(client.id)}</Td>
              <Td style={{textAlign:'right'}}>
                <IconButton onClick={() => openForm(client)}><Pencil size={16}/></IconButton>
                <IconButton onClick={() => handleDelete(client.id)}><Trash2 size={16}/></IconButton>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>

      {isFormOpen && (
        <Overlay onClick={() => setIsFormOpen(false)}>
          <Modal onClick={e => e.stopPropagation()}>
            <div style={{display:'flex', justifyContent:'space-between', marginBottom: 20}}>
              <h2>{editingClient ? 'Editar' : 'Novo'} Cliente</h2>
              <IconButton onClick={() => setIsFormOpen(false)}><X size={20}/></IconButton>
            </div>

            <Grid><label>Nome *</label>
              <input value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
            </Grid>
            <Grid><label>CPF *</label>
              <input value={formData.cpf} onChange={e => setFormData({...formData, cpf: formatCPF(e.target.value)})} maxLength={14} placeholder="000.000.000-00"/>
            </Grid>
            <Grid><label>Telefone *</label>
              <input value={formData.telefone} onChange={e => setFormData({...formData, telefone: formatPhone(e.target.value)})} maxLength={15} placeholder="(00) 00000-0000"/>
            </Grid>
            <Grid><label>Email *</label>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </Grid>
            <Grid><label>Endereço</label>
              <input value={formData.endereco || ''} onChange={e => setFormData({...formData, endereco: e.target.value})} />
            </Grid>

            <div style={{display:'flex', justifyContent:'flex-end', marginTop: 20}}>
              <Button onClick={handleSave}>{editingClient ? 'Atualizar' : 'Cadastrar'}</Button>
            </div>
          </Modal>
        </Overlay>
      )}
    </Container>
  );
}