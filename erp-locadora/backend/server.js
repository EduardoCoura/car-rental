const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = 3000;

app.use(express.json());
app.use(cors());

// --- ROTAS DE CARROS (Atualizado com DELETE/PUT) ---
app.put('/carros/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const dados = req.body;
    // Converte tipos se necessário
    if(dados.ano) dados.ano = Number(dados.ano);
    if(dados.valorDiaria) dados.valorDiaria = Number(dados.valorDiaria); // Frontend manda 'diaria', banco usa 'valorDiaria'? Vamos padronizar no front.
    
    const carro = await prisma.carro.update({ where: { id: parseInt(id) }, data: dados });
    res.json(carro);
  } catch (error) { res.status(400).json({ error: 'Erro ao atualizar carro' }); }
});

app.delete('/carros/:id', async (req, res) => {
  try {
    await prisma.carro.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Carro deletado' });
  } catch (error) { res.status(400).json({ error: 'Erro ao deletar carro' }); }
});


// --- ROTAS DE ALUGUÉIS (Atualizado para nova lógica) ---
app.get('/alugueis', async (req, res) => {
  try {
    const alugueis = await prisma.aluguel.findMany({
      include: { carro: true, cliente: true } // Traz os dados completos
    });
    res.json(alugueis);
  } catch (error) { res.status(500).json({ error: 'Erro ao buscar aluguéis' }); }
});

app.post('/alugueis', async (req, res) => {
  try {
    const { clienteId, carroId, dataRetirada, dataDevolucao, valorTotal, observacoes } = req.body;

    const resultado = await prisma.$transaction(async (tx) => {
      // 1. Cria Aluguel
      const novoAluguel = await tx.aluguel.create({
        data: {
          clienteId: parseInt(clienteId),
          carroId: parseInt(carroId),
          dataRetirada: new Date(dataRetirada),
          dataDevolucao: new Date(dataDevolucao),
          valorTotal: parseFloat(valorTotal),
          observacoes,
          status: 'ativo'
        }
      });
      // 2. Atualiza Carro
      await tx.carro.update({
        where: { id: parseInt(carroId) },
        data: { status: 'alugado' } // Usando minúsculo para bater com seu código
      });
      return novoAluguel;
    });
    res.status(201).json(resultado);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Erro ao criar aluguel' });
  }
});

// Atualizar Status do Aluguel (Finalizar/Cancelar)
app.put('/alugueis/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'finalizado' ou 'cancelado'

    // Buscamos o aluguel para saber qual carro liberar
    const aluguelAntigo = await prisma.aluguel.findUnique({ where: { id: parseInt(id) }});

    const resultado = await prisma.$transaction(async (tx) => {
      const aluguelAtualizado = await tx.aluguel.update({
        where: { id: parseInt(id) },
        data: { status }
      });

      // Se finalizar ou cancelar, libera o carro
      if (status === 'finalizado' || status === 'cancelado') {
        await tx.carro.update({
          where: { id: aluguelAntigo.carroId },
          data: { status: 'disponivel' }
        });
      }
      return aluguelAtualizado;
    });
    res.json(resultado);
  } catch (error) { res.status(400).json({ error: 'Erro ao atualizar aluguel' }); }
});

// --- ROTAS DE CLIENTES ---

app.get('/clientes', async (req, res) => {
  try {
    const clientes = await prisma.cliente.findMany({ orderBy: { id: 'desc' } });
    res.json(clientes);
  } catch (error) { res.status(500).json({ error: 'Erro ao buscar clientes' }); }
});

app.post('/clientes', async (req, res) => {
  try {
    const { nome, email, cpf, telefone, endereco } = req.body;
    const novo = await prisma.cliente.create({
      data: { nome, email, cpf, telefone, endereco }
    });
    res.status(201).json(novo);
  } catch (error) { res.status(400).json({ error: 'Erro (CPF/Email já existem)' }); }
});

// Atualizar Cliente (PUT)
app.put('/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, cpf, telefone, endereco } = req.body;
    const atualizado = await prisma.cliente.update({
      where: { id: parseInt(id) },
      data: { nome, email, cpf, telefone, endereco }
    });
    res.json(atualizado);
  } catch (error) { res.status(400).json({ error: 'Erro ao atualizar' }); }
});

// Deletar Cliente (DELETE)
app.delete('/clientes/:id', async (req, res) => {
  try {
    await prisma.cliente.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Removido com sucesso' });
  } catch (error) { res.status(400).json({ error: 'Erro ao remover' }); }
});

app.listen(PORT, () => {
  console.log(`🔥 Servidor rodando na porta ${PORT}`);
});