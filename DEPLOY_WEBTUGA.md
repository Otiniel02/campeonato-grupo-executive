# Deploy via GitHub na WebTuga (cPanel + MySQL / MariaDB)

Este projecto está preparado para ser publicado no **GitHub** e instalado directamente no alojamento **WebTuga (cPanel)** com ligação nativa à base de dados **MySQL / MariaDB** (driver `mysql2`, compatível com Node.js 18, 20, 22 e 24).

> Em desenvolvimento local (sem `.env`), o servidor usa SQLite automaticamente. Em produção na WebTuga, basta preencher o `.env` com os dados MySQL do cPanel — **todas as 9 tabelas e os dados iniciais são criados automaticamente no primeiro arranque** (também existe o ficheiro opcional `database/schema_mysql.sql` para importação manual via phpMyAdmin).

---

## 1. Enviar o projecto para o GitHub

Crie um repositório vazio no GitHub (ex.: `campeonato-grupo-executive`) e execute na pasta do projecto:

```bash
git remote add origin https://github.com/SEU_UTILIZADOR/campeonato-grupo-executive.git
git branch -M main
git push -u origin main
```

---

## 2. Criar a Base de Dados MySQL no cPanel da WebTuga

1. Aceda ao **cPanel da WebTuga** → **Bases de Dados MySQL** (*MySQL® Databases*).
2. Crie uma nova base de dados (ex.: `seuuser_campeonato`).
3. Crie um utilizador MySQL com palavra-passe forte (ex.: `seuuser_dbadmin`).
4. Em **Adicionar utilizador à base de dados**, associe o utilizador à base de dados com **Todos os Privilégios** (*ALL PRIVILEGES*).
5. *(Opcional)* Pode também importar `database/schema_mysql.sql` no **phpMyAdmin**, embora o servidor crie automaticamente o schema ao iniciar.

---

## 3. Ligar o GitHub e a Aplicação Node.js na WebTuga

### A) Clonar via Git Version Control (cPanel)
1. No cPanel → **Git™ Version Control** → **Create**.
2. Cole o URL do seu repositório GitHub.
3. Defina o **Repository Path**, por exemplo: `campeonato-executive`.
4. Clique em **Create** (e sempre que fizer `git push` no futuro, basta clicar em **Manage → Pull or Deploy → Update from Remote**).

### B) Configurar o ficheiro `.env`
Na pasta do projecto na WebTuga (`campeonato-executive`), copie `.env.example` para `.env` e preencha os seus dados MySQL:

```env
NODE_ENV=production
COOKIE_SECURE=true
DB_DRIVER=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=seuuser_dbadmin
DB_PASSWORD=SUA_PASSWORD_MYSQL
DB_NAME=seuuser_campeonato
```

### C) Criar a Aplicação em **Setup Node.js App** (cPanel)
1. No cPanel → **Setup Node.js App** → **Create Application**.
2. Preencha:
   - **Node.js version**: `20.x` ou `22.x` (recomendado)
   - **Application mode**: `Production`
   - **Application root**: `campeonato-executive`
   - **Application URL**: escolha o seu domínio ou subdomínio (ex.: `campeonato.oseudominio.pt`)
   - **Application startup file**: `app.cjs`
3. Clique em **Create**.
4. Na página da aplicação criada, clique em **Run NPM Install** (instala dependências incluindo `mysql2`).
5. Aceda ao **Terminal** do cPanel (ou SSH), entre no ambiente virtual Node indicado no topo do *Setup Node.js App* e gere a build de produção do front-end:
   ```bash
   cd ~/campeonato-executive
   npm run build
   ```
6. Volte a **Setup Node.js App** e clique em **Restart**.

---

## 4. Validar a Ligação à Base de Dados

Abra no navegador:

```
https://oseudominio.pt/api/health
```

Deverá receber uma resposta JSON semelhante a:

```json
{
  "status": "ok",
  "engine": "MySQL",
  "databasePath": "localhost/seuuser_campeonato",
  "registrationsCount": 6,
  "messagesCount": 0,
  "usersCount": 9,
  "resultsCount": 31
}
```

### Credenciais iniciais (altere após o primeiro acesso)
- **Administrador**: `admin@grupoexecutive.pt` / `Executive2026!`
- **Participante exemplo**: `otiniel.sousa@grupoexecutive.pt` / `Participante2026!`
