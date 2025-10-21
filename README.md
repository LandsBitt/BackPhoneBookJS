# Phonebook API

API simples de lista telefônica usando Express.js e SQLite.

Porta: 3000

Rotas:
- GET /contacts
- GET /contacts/:id
- POST /contacts
- PUT /contacts/:id
- DELETE /contacts/:id

Instalação e execução:

1. Inicializar projeto (se ainda não o fez):

   npm init -y

2. Instalar dependências:

   npm install express sqlite3
   npm install -D nodemon

3. Iniciar servidor em desenvolvimento:

   npm run dev

4. Testar rotas (exemplos com curl no PowerShell):

   # Criar contato
   curl -X POST http://localhost:3000/contacts -H "Content-Type: application/json" -d '{"nome":"João","email":"joao@example.com","telefone":"123456789"}'

   # Listar contatos
   curl http://localhost:3000/contacts

   # Obter por id
   curl http://localhost:3000/contacts/1

   # Atualizar
   curl -X PUT http://localhost:3000/contacts/1 -H "Content-Type: application/json" -d '{"telefone":"987654321"}'

   # Deletar
   curl -X DELETE http://localhost:3000/contacts/1

Observações:
- O arquivo `database.sqlite` será criado automaticamente na raiz do projeto quando o servidor for iniciado.
- `nome` e `telefone` são campos obrigatórios ao criar um contato.
