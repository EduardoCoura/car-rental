/*
  Warnings:

  - Added the required column `ano` to the `Carro` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cor` to the `Carro` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Cliente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Ativo',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Carro" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "modelo" TEXT NOT NULL,
    "marca" TEXT NOT NULL,
    "placa" TEXT NOT NULL,
    "cor" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "valorDiaria" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Disponível'
);
INSERT INTO "new_Carro" ("id", "marca", "modelo", "placa", "status", "valorDiaria") SELECT "id", "marca", "modelo", "placa", "status", "valorDiaria" FROM "Carro";
DROP TABLE "Carro";
ALTER TABLE "new_Carro" RENAME TO "Carro";
CREATE UNIQUE INDEX "Carro_placa_key" ON "Carro"("placa");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_email_key" ON "Cliente"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_cpf_key" ON "Cliente"("cpf");
