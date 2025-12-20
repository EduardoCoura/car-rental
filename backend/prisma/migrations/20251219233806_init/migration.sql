-- CreateTable
CREATE TABLE "Carro" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "modelo" TEXT NOT NULL,
    "marca" TEXT NOT NULL,
    "placa" TEXT NOT NULL,
    "valorDiaria" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Disponível'
);

-- CreateTable
CREATE TABLE "Aluguel" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cliente" TEXT NOT NULL,
    "dataRetirada" DATETIME NOT NULL,
    "dataDevolucao" DATETIME NOT NULL,
    "total" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Ativo',
    "carroId" INTEGER NOT NULL,
    CONSTRAINT "Aluguel_carroId_fkey" FOREIGN KEY ("carroId") REFERENCES "Carro" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Carro_placa_key" ON "Carro"("placa");
