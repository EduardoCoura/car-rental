import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [cars, setCars] = useState([]); // Renomeado para cars
  const [rentals, setRentals] = useState([]); // Renomeado para rentals
  const [clients, setClients] = useState([]); // Renomeado para clients

  // ⚠️ SEU LINK DO CODESPACES AQUI ⚠️
  const API_URL = 'https://reimagined-bassoon-5gvgjqv5qj6gf7x77-3000.app.github.dev'; 

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      const [resCars, resRentals, resClients] = await Promise.all([
        fetch(`${API_URL}/carros`),
        fetch(`${API_URL}/alugueis`),
        fetch(`${API_URL}/clientes`)
      ]);

      if (resCars.ok) setCars(await resCars.json());
      if (resRentals.ok) setRentals(await resRentals.json());
      if (resClients.ok) setClients(await resClients.json());
    } catch (error) { console.error(error); }
  }

  // --- CARROS ---
  const addCar = async (data) => {
    // Mapeia os campos do frontend para o backend se necessário
    const payload = { ...data, valorDiaria: data.diaria }; 
    const res = await fetch(`${API_URL}/carros`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
    if(res.ok) { carregarDados(); return true; }
  };

  const updateCar = async (id, data) => {
    const payload = { ...data, valorDiaria: data.diaria };
    const res = await fetch(`${API_URL}/carros/${id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
    if(res.ok) { carregarDados(); return true; }
  };

  const deleteCar = async (id) => {
    const res = await fetch(`${API_URL}/carros/${id}`, { method: 'DELETE' });
    if(res.ok) { carregarDados(); return true; }
  };

  // --- CLIENTES ---
  const addClient = async (data) => {
    const res = await fetch(`${API_URL}/clientes`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data) });
    if(res.ok) { carregarDados(); return true; }
  };
  const updateClient = async (id, data) => {
    const res = await fetch(`${API_URL}/clientes/${id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data) });
    if(res.ok) { carregarDados(); return true; }
  };
  const deleteClient = async (id) => {
    const res = await fetch(`${API_URL}/clientes/${id}`, { method: 'DELETE' });
    if(res.ok) { carregarDados(); return true; }
  };

  // --- ALUGUÉIS ---
  const addRental = async (data) => {
    const res = await fetch(`${API_URL}/alugueis`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data) });
    if(res.ok) { carregarDados(); return true; }
  };

  const updateRental = async (id, data) => {
    const res = await fetch(`${API_URL}/alugueis/${id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data) });
    if(res.ok) { carregarDados(); return true; }
  };

  return (
    <DataContext.Provider value={{ 
      cars, rentals, clients,
      addCar, updateCar, deleteCar,
      addClient, updateClient, deleteClient,
      addRental, updateRental
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}