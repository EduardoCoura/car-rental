import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useData } from '../contexts/DataContext';
import { Plus, Pencil, Trash2, Search, Filter, X, AlertTriangle } from 'lucide-react';

// --- STYLED COMPONENTS (Tradução do Tailwind) ---
const Container = styled.div` display: flex; flex-direction: column; gap: 24px; color: #e4e4e7; `;
const Header = styled.div` display: flex; justify-content: space-between; align-items: flex-end; h1 { font-size: 1.8rem; font-weight: bold; color: white; } p { color: #a1a1aa; } `;
const Button = styled.button` background: white; color: black; border: none; padding: 10px 16px; border-radius: 6px; font-weight: 600; display: flex; align-items: center; gap: 8px; cursor: pointer; &:disabled { opacity: 0.5; cursor: not-allowed; } `;
const FilterBar = styled.div` display: flex; gap: 12px; margin-bottom: 10px; `;
const SearchInput = styled.div` background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 10px; display: flex; align-items: center; gap: 10px; width: 300px; input { background: transparent; border: none; color: white; width: 100%; outline: none; } svg { color: #71717a; } `;
const Table = styled.table` width: 100%; border-collapse: collapse; background: #09090b; border: 1px solid #27272a; border-radius: 8px; `;
const Th = styled.th` text-align: left; padding: 16px; border-bottom: 1px solid #27272a; color: #71717a; font-size: 0.875rem; `;
const Td = styled.td` padding: 16px; border-bottom: 1px solid #27272a; font-size: 0.875rem; vertical-align: middle; `;
const Badge = styled.span` padding: 4px 10px; border-radius: 99px; font-size: 0.75rem; font-weight: 600; background: ${props => props.bg}; color: ${props => props.color}; `;
const IconButton = styled.button` background: transparent; border: none; color: #71717a; padding: 6px; cursor: pointer; &:hover { color: white; } &:disabled { opacity: 0.3; } `;

// MODAL STYLES
const Overlay = styled.div` position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 50; `;
const Modal = styled.div` background: #18181b; border: 1px solid #27272a; border-radius: 12px; width: 500px; padding: 24px; `;
const FormGroup = styled.div` margin-bottom: 16px; label { display: block; color: #a1a1aa; font-size: 0.875rem; margin-bottom: 6px; } input, select { width: 100%; background: #09090b; border: 1px solid #27272a; padding: 10px; border-radius: 6px; color: white; outline: none; } `;
const Flex = styled.div` display: flex; gap: 12px; `;

export default function Carros() {
  const { cars, addCar, updateCar, deleteCar } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // FORM STATE
  const [formData, setFormData] = useState({ modelo: "", marca: "", ano: 2024, placa: "", status: "disponivel", cor: "", diaria: 0 });

  const openForm = (car = null) => {
    if (car) {
      setEditingCar(car);
      setFormData({ ...car, diaria: car.valorDiaria || car.diaria }); // Adaptação do backend
    } else {
      setEditingCar(null);
      setFormData({ modelo: "", marca: "", ano: 2024, placa: "", status: "disponivel", cor: "", diaria: 0 });
    }
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (editingCar) await updateCar(editingCar.id, formData);
    else await addCar(formData);
    setIsFormOpen(false);
  };

  const handleDelete = async (id) => {
    if(confirm("Tem certeza que deseja excluir?")) await deleteCar(id);
  };

  const filteredCars = cars.filter(car => {
    const matchesSearch = car.modelo.toLowerCase().includes(searchTerm.toLowerCase()) || car.placa.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || car.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getBadgeStyle = (status) => {
    if (status === 'disponivel') return { bg: 'white', color: 'black' };
    if (status === 'alugado') return { bg: '#27272a', color: '#a1a1aa' };
    return { bg: '#450a0a', color: '#f87171' }; // manutencao
  };

  return (
    <Container>
      <Header>
        <div><h1>Carros</h1><p>Gerencie o cadastro de veículos</p></div>
        <Button onClick={() => openForm()}><Plus size={16} /> Novo Carro</Button>
      </Header>

      <FilterBar>
        <SearchInput>
          <Search size={16} /><input placeholder="Buscar carros..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </SearchInput>
        <select 
          style={{background: '#18181b', color: 'white', border: '1px solid #27272a', borderRadius: 6, padding: '0 12px'}}
          value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">Todos os status</option>
          <option value="disponivel">Disponível</option>
          <option value="alugado">Alugado</option>
          <option value="manutencao">Manutenção</option>
        </select>
      </FilterBar>

      <Table>
        <thead>
          <tr><Th>Veículo</Th><Th>Ano</Th><Th>Placa</Th><Th>Cor</Th><Th>Diária</Th><Th>Status</Th><Th style={{textAlign: 'right'}}>Ações</Th></tr>
        </thead>
        <tbody>
          {filteredCars.map(car => {
            const badge = getBadgeStyle(car.status);
            return (
              <tr key={car.id}>
                <Td><strong>{car.marca} {car.modelo}</strong></Td>
                <Td>{car.ano}</Td>
                <Td style={{fontFamily: 'monospace'}}>{car.placa}</Td>
                <Td>{car.cor}</Td>
                <Td>R$ {(car.valorDiaria || car.diaria)?.toFixed(2)}</Td>
                <Td><Badge bg={badge.bg} color={badge.color}>{car.status}</Badge></Td>
                <Td style={{textAlign: 'right'}}>
                  <IconButton onClick={() => openForm(car)}><Pencil size={16}/></IconButton>
                  <IconButton onClick={() => handleDelete(car.id)} disabled={car.status === 'alugado'}><Trash2 size={16}/></IconButton>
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
              <h2>{editingCar ? 'Editar' : 'Novo'} Carro</h2>
              <IconButton onClick={() => setIsFormOpen(false)}><X size={20}/></IconButton>
            </div>
            <Flex>
              <FormGroup style={{flex:1}}><label>Modelo</label><input value={formData.modelo} onChange={e => setFormData({...formData, modelo: e.target.value})} /></FormGroup>
              <FormGroup style={{flex:1}}><label>Marca</label><input value={formData.marca} onChange={e => setFormData({...formData, marca: e.target.value})} /></FormGroup>
            </Flex>
            <Flex>
              <FormGroup style={{flex:1}}><label>Ano</label><input type="number" value={formData.ano} onChange={e => setFormData({...formData, ano: Number(e.target.value)})} /></FormGroup>
              <FormGroup style={{flex:1}}><label>Placa</label><input value={formData.placa} onChange={e => setFormData({...formData, placa: e.target.value.toUpperCase()})} /></FormGroup>
            </Flex>
            <Flex>
              <FormGroup style={{flex:1}}><label>Cor</label><input value={formData.cor} onChange={e => setFormData({...formData, cor: e.target.value})} /></FormGroup>
              <FormGroup style={{flex:1}}><label>Diária (R$)</label><input type="number" value={formData.diaria} onChange={e => setFormData({...formData, diaria: Number(e.target.value)})} /></FormGroup>
            </Flex>
            <FormGroup><label>Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                <option value="disponivel">Disponível</option>
                <option value="manutencao">Manutenção</option>
                {/* Alugado é automático, mas deixamos aqui se precisar corrigir */}
                <option value="alugado">Alugado</option>
              </select>
            </FormGroup>
            <div style={{display:'flex', justifyContent:'flex-end', marginTop: 20}}>
              <Button onClick={handleSave}>Salvar</Button>
            </div>
          </Modal>
        </Overlay>
      )}
    </Container>
  );
}