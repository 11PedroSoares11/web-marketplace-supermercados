# Trabalho Prático PAW 2026 - Gestão de Supermercado e Encomendas

Projeto desenvolvido no âmbito da unidade curricular de Programação de Aplicações Web.

## Implementações / Funcionalidades Desenvolvidas

O projeto consiste numa plataforma completa para a gestão de uma cadeia de supermercados, incluindo um sistema de Venda em caixa, em que o cliente pode optar por levantar os produtos na loja ou entrega ao domicílio, complementando o sistema de encomendas para clientes. 

**Principais Funcionalidades:**
* **Autenticação e Perfis de Utilizador:** Sistema com 4 tipos de perfis distintos:
  * **Administrador:** Gestão global da plataforma (gerir utilizadores, gerir categorias, e pode aprovar ou recusar supermercados e estafetas).
  * **Supermercado** Gestão dos produtos, vendas em caixa, e acompanhamento das encomendas específicas da sua loja.
  * **Estafeta:** Acesso a encomendas atribuídas e atualização do estado das entregas (recolha, a caminho, entregue).
* **Gestão de Encomendas:** Fluxo completo desde o carrinho, checkout (online ou loja), preparação, até à entrega/levantamento.
* **Gestão de Produtos:** Um supermercado pode adicionar produtos, atualizar, eliminar os seus dados e verificar os produtos que tem em stock.
* **Venda em Caixa:** O sistema de Venda em Caixa foi desenhado para simular um ponto de venda real, permitindo que o supermercado processe compras físicas enquanto mantém a sincronização total com o inventário digital:
  * **Identificação do Cliente:** Permite a pesquisa de clientes existentes por email ou o registo imediato de novos clientes (utilizando o NIF como chave de acesso inicial).
  * **Seleção Híbrida de Itens:** Interface otimizada para a adição de produtos ao carrinho, com verificação de stock em tempo real e cálculo automático de subtotais.
  * **Flexibilidade na Entrega:** Oferece duas modalidades distintas:
    * **Levantamento (Leva Agora):** Conclui a venda imediatamente, abate no stock e regista o histórico.
    * **Entrega ao Domicílio:** Integra a venda física no fluxo logístico dos Estafetas, criando uma encomenda que será gerida na plataforma até chegar à morada do cliente.

---

## Dados de Acesso (Contas de Teste)

Para testar todas as funcionalidades da plataforma, utilize as seguintes credenciais de acesso:

| Perfil | Email de Login | Password |
| :--- | :--- | :--- | :--- |
| **Administrador** | `adminRog@gmail.com` | `123456` | 
| **Estafeta** | `manu@estafeta.com` | `123456` | 
| **Estafeta** | `serginho@gmail.com` | `123456` | 
| **Estafeta** | `JoseS@gmail.com` | `123456` | 
| **Supermercado** | `mercadinhos@adriano.com` | `123456` | 
| **Supermercado** | `joaoL@gmail.com` | `123456` | 
| **Supermercado** | `joel@gmail.com` | `123456` | 

---

## Como Executar o Projeto Localmente

1. Garantir que o **Node.js** e o **MongoDB** estão instalados e a correr.
2. Abrir o terminal na pasta do projeto e instalar as dependências:
   ```bash
   npm install
   ```
3. Configurar as variáveis de ambiente no ficheiro `.env` (ex: URI do MongoDB, JWT secret, etc.).
4. Executar a aplicação:
   ```bash
   npm start
   ```
5. Aceder no browser através de: `http://localhost:3000`

acesso ao mongo e jwt secret:
MONGO_URI=mongodb+srv://8230289_db_user:ic5eyHYWNZN5Tzmq@cluster0.ghgtoxc.mongodb.net/marketplace?retryWrites=true&w=majority
JWT_SECRET=$2a$12$NnmNJvdY21tPyWjDCBfTBO/f9oFOvRf6YooxVtyr9RRtCBfaMfo4O