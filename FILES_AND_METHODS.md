# Arquivos e métodos do projeto Phonebook API

Este documento descreve a estrutura do projeto, o propósito de cada arquivo e os métodos/funções importantes com seus comportamentos esperados, entradas, saídas e possíveis erros.

## Visão geral da estrutura

- `server.js` - Ponto de entrada do servidor Express.
- `routes/contactsRoutes.js` - Define as rotas relacionadas a contatos.
- `controllers/contactsController.js` - Controladores que traduzem requisições HTTP em chamadas ao modelo.
- `models/contactsModel.js` - Acesso ao banco de dados SQLite e lógica para CRUD de contatos.
- `middleware/errorHandler.js` - Middleware global para tratamento de erros.
- `package.json` - Dependências e scripts do projeto.
- `.gitignore` - Arquivos ignorados pelo Git.
- `README.md` - Instruções básicas para uso do projeto.
- `database.sqlite` (gerado em tempo de execução) - Arquivo do banco de dados SQLite.

---

## `server.js`

Propósito: inicializar o servidor Express e montar middlewares/rotas.

Principais trechos:
- app.use(express.json())
  - Converte JSON do corpo das requisições em `req.body`.
- app.use('/contacts', contactsRoutes)
  - Registra o roteador de contatos nas rotas que começam com `/contacts`.
- app.use(errorHandler)
  - Middleware global para capturar erros lançados nas rotas/handlers.
- app.listen(PORT)
  - Inicia o servidor na porta especificada.

Erros/observações:
- Porta padrão usa `process.env.PORT || 3000`.

---

## `routes/contactsRoutes.js`

Propósito: mapear endpoints HTTP para os métodos do controller.

Rotas definidas:
- GET `/` -> `contactsController.getAllContacts`
- GET `/:id` -> `contactsController.getContactById`
- POST `/` -> `contactsController.createContact`
- PUT `/:id` -> `contactsController.updateContact`
- DELETE `/:id` -> `contactsController.deleteContact`

Observações:
- O arquivo apenas encaminha a requisição; validações e respostas estão no controller/model.

---

## `controllers/contactsController.js`

Propósito: lidar com requisições HTTP, validar/parsing de parâmetros básicos e chamar o `contactsModel`.

Métodos importantes:

- `getAllContacts(req, res)`
  - Entrada: nenhum parâmetro especial; usa `req`/`res` do Express.
  - Saída: 200 com array de contatos JSON.
  - Erros: retorna 500 com `{ error: err.message }` em caso de exceção.

- `getContactById(req, res)`
  - Entrada: `req.params.id` (string); o controller converte para inteiro.
  - Saída: 200 com objeto do contato se encontrado.
  - Erros: 404 se não encontrado; 500 em erro interno.

- `createContact(req, res)`
  - Entrada: `req.body` com `{ nome, email, telefone }`.
  - Validações: verifica presença de `nome` e `telefone` (no controller) e delega validações adicionais ao model.
  - Saída: 201 com o objeto do novo contato.
  - Erros: 400 para campos obrigatórios ausentes; 500 em erro interno.

- `updateContact(req, res)`
  - Entrada: `req.params.id` e `req.body` com campos a atualizar.
  - Saída: 200 com o objeto atualizado.
  - Erros: 404 se não encontrado; 500 em erro interno.

- `deleteContact(req, res)`
  - Entrada: `req.params.id`.
  - Saída: 200 com `{ message: 'Contact deleted' }` se removido.
  - Erros: 404 se não encontrado; 500 em erro interno.

Observação: o controller captura exceções lançadas pelo model e responde com código 500 ou 400 conforme apropriado; o `errorHandler` centraliza respostas quando o model lança erros com `type: 'validation'`.

---

## `models/contactsModel.js`

Propósito: encapsular a lógica de acesso ao banco de dados SQLite e expor métodos assíncronos para CRUD.

Setup inicial:
- Usa `sqlite3` em modo `verbose()`.
- `dbPath` aponta para `../database.sqlite` (arquivo criado automaticamente se não existir).
- Ao iniciar, cria a tabela `contacts` se não existir:

  ```sql
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT,
    telefone TEXT NOT NULL
  )
  ```

Funções utilitárias:
- `runAsync(sql, params)` -> Promise que resolve com `this` (info do `run`) ou rejeita com `err`.
- `allAsync(sql, params)` -> Promise que resolve com `rows` (array).
- `getAsync(sql, params)` -> Promise que resolve com `row` (objeto) ou `undefined`.

Métodos exportados:

- `getAll()`
  - Retorna `allAsync('SELECT * FROM contacts ORDER BY id DESC')`.
  - Saída: Promise -> Array de contatos.

- `getById(id)`
  - Retorna `getAsync('SELECT * FROM contacts WHERE id = ?', [id])`.
  - Saída: Promise -> contato ou `undefined`.

- `create({ nome, email, telefone })`
  - Validações realizadas:
    - `nome` deve ser string não vazia (trim).
    - `telefone` deve ser string de 8 a 15 dígitos (apenas números).
    - `email` se fornecido deve casar com regex simples de email.
  - Se inválido, lança `{ type: 'validation', message: '...' }`.
  - Insere no banco e retorna o objeto criado com `id`.

- `update(id, { nome, email, telefone })`
  - Busca o registro existente; se não encontrado retorna `null`.
  - Mescla campos novos com existentes.
  - Validações semelhantes ao `create` (quando os campos forem strings/fornecidos).
  - Atualiza no banco e retorna o objeto atualizado.

- `remove(id)`
  - Verifica se existe; se não existe retorna `false`.
  - Remove e retorna `true`.

Erros/observações:
- Validações lançam objetos com `type: 'validation'` para que o middleware `errorHandler` responda com status 400.
- `telefone` usa regex `/^\d{8,15}$/` assumindo apenas dígitos; para suportar formatos internacionais você pode usar bibliotecas como `libphonenumber-js`.

---

## `middleware/errorHandler.js`

Propósito: capturar erros não tratados e enviar respostas HTTP apropriadas.

Comportamento:
- Se `err.type === 'validation'`, responde com 400 e `{ error: err.message }`.
- Caso contrário, responde com 500 e `{ error: 'Internal Server Error', message: err.message }`.

Uso: deve ser registrado por último em `server.js` com `app.use(errorHandler)`.

---

## Pontos de melhoria sugeridos

- Adicionar testes automatizados (por exemplo com `mocha` + `supertest`).
- Adicionar logs estruturados (winston/pino).
- Proteger endpoints com autenticação (JWT) em produção.
- Tratar concorrência/locks em SQLite para altas cargas (usar pool ou migrar para outro SGBD se necessário).
- Adicionar validação mais robusta de telefones com `libphonenumber-js`.

---

## Como testar manualmente (PowerShell)

1. Iniciar servidor:

```powershell
npm run dev
```

2. Criar contato (usando objeto PowerShell):

```powershell
$body = @{ nome = 'Carlos Pereira'; email = 'carlos.pereira@example.com'; telefone = '987654321' }
Invoke-RestMethod -Uri 'http://localhost:3000/contacts' -Method Post -Body ($body | ConvertTo-Json) -ContentType 'application/json'
```

3. Listar contatos:

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/contacts' -Method Get
```

4. Obter por ID:

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/contacts/1' -Method Get
```

5. Atualizar:

```powershell
$body = @{ telefone = '111222333' }
Invoke-RestMethod -Uri 'http://localhost:3000/contacts/1' -Method Put -Body ($body | ConvertTo-Json) -ContentType 'application/json'
```

6. Deletar:

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/contacts/1' -Method Delete
```

---

Se quiser, eu posso:
- Gerar testes automáticos e executá-los aqui; ou
- Adicionar a resposta `Location` no POST; ou
- Integrar validação com uma biblioteca (`joi`/`yup`) para centralizar regras.

Diga qual das opções prefere que eu implemente a seguir.