# Minhas Despesas

App de despesas pessoais que substitui a planilha `Despesas_Anuais.xlsx`.
Funciona no celular e no computador, pode ser instalado como app e não custa nada:
o site fica no **GitHub Pages** e os dados no **Supabase** (plano gratuito).

## O que ele faz

- **Mês:** mostra quanto sobra para passar o mês (entradas − fixas − variáveis − guardado). No mês atual também mostra quanto dá para gastar por dia até o fim do mês.
- **Lançamento rápido:** escolha Gasto, Entrada ou Guardei, digite a descrição e o valor (ex.: "Pizza" e "50") e toque em Adicionar.
- **Despesas fixas:** cada uma tem um campo de valor no mês, e ele salva sozinho quando você sai do campo. O botão "Preencher" copia os valores do mês anterior (ou o valor padrão) para as que estiverem vazias.
- **Editar ou excluir:** toque em qualquer lançamento da lista.
- **Ano:** gráfico e tabela mês a mês, quanto você guardou no ano e quanto gastou em cada despesa fixa.
- **Ajustes:** criar, renomear, reordenar e excluir despesas fixas, importar a planilha antiga e baixar um backup em Excel.

Quando você exclui uma despesa fixa, os meses antigos continuam com o valor que já tinham, e dá para restaurá-la depois.

---

## Passo a passo para colocar no ar (uns 20 minutos, uma vez só)

### 1. Supabase (banco de dados)

1. Crie uma conta em https://supabase.com e um **New project** (plano Free). Escolha a região mais próxima, de preferência São Paulo, e guarde a senha do banco.
2. No menu do projeto, abra **SQL Editor**, clique em **New query**, cole todo o conteúdo do arquivo `supabase.sql` e clique em **Run**.
3. Crie o seu usuário em **Authentication → Users → Add user → Create new user**. Informe seu e-mail e uma senha e marque a opção de confirmar o usuário automaticamente (Auto Confirm).
4. Bloqueie cadastros de estranhos em **Authentication → Sign In / Providers** (o nome pode variar um pouco) e **desligue "Allow new users to sign up"**.
5. Copie dois valores em **Project Settings → API** (ou "API Keys"):
   - **Project URL** (`https://xxxx.supabase.co`)
   - a chave **anon** / **publishable**. **Nunca** use a `service_role` / `secret`.

### 2. Configurar o app

Abra o `config.js` num editor de texto (pode ser o Bloco de Notas) e cole os dois valores:

```js
SUPABASE_URL: "https://xxxx.supabase.co",
SUPABASE_KEY: "sua-chave-anon-ou-publishable",
```

A chave pública pode ficar visível no GitHub. O que protege seus dados é o login junto com as regras de segurança (RLS) que o `supabase.sql` ativou.

### 3. GitHub Pages (o site)

1. Crie uma conta em https://github.com e um **New repository** (ex.: `despesas`) como **Public**. No plano gratuito, o GitHub Pages só funciona em repositório público. Só o código fica visível: seus gastos ficam no Supabase, protegidos pelo login.
2. No repositório, clique em **Add file → Upload files** e arraste **todos os arquivos desta pasta, incluindo a pasta `.github`**. Depois clique em **Commit changes**.
   - No Windows, a pasta `.github` pode não aparecer por começar com ponto. Se for o caso, crie o arquivo no próprio GitHub: **Add file → Create new file**, digite o nome `.github/workflows/manter-ativo.yml` e cole o conteúdo.
3. Ative o site em **Settings → Pages → Build and deployment**: Source = **Deploy from a branch**, Branch = **main** e pasta **/ (root)**. Clique em **Save**.
4. Em 1 ou 2 minutos o endereço aparece ali mesmo: `https://SEU-USUARIO.github.io/despesas/`.

### 4. Evitar que o Supabase pause (recomendado)

O plano gratuito pausa o projeto depois de cerca de 1 semana sem uso. Antes disso, manda um e-mail de aviso, e dá para reativar no painel. Se você lança gastos toda semana, isso não acontece. Para garantir mesmo assim:

1. No GitHub, vá em **Settings → Secrets and variables → Actions → New repository secret** e crie:
   - `SUPABASE_URL` com a Project URL
   - `SUPABASE_KEY` com a mesma chave do `config.js`
2. Em **Actions → Manter Supabase ativo → Run workflow**, rode uma vez para testar. Deve terminar com ✓ verde.

O workflow faz uma consulta simples a cada 2 dias. O GitHub desliga agendamentos de repositórios públicos que ficam 60 dias sem nenhum commit. Se chegar um e-mail avisando disso, é só reativar em Actions.

### 5. Primeiro uso

1. Abra o endereço do site e entre com o e-mail e a senha do passo 1.3.
2. Vá em **Ajustes → Importar a planilha antiga** e escolha o `Despesas_Anuais.xlsx`. Ele mostra quantos lançamentos vai importar antes de gravar.
3. No celular, instale o app:
   - Android/Chrome: menu ⋮ → **Adicionar à tela inicial / Instalar app**.
   - iPhone/Safari: botão compartilhar → **Adicionar à Tela de Início**.

---

## Como a planilha é importada

- **Fixas** (Dízimo, Cartão, Academia, moto, Gasolina, Cabelo, cell): viram as despesas fixas do app, com o valor de cada mês.
- **Faculdade, IPVA, Nutricionista, Impréstimo mãe, whey** etc. viram gastos variáveis daquele mês, com o mesmo nome. Se quiser alguma delas como fixa, crie em Ajustes.
- **Lista "outros":** cada item vira um gasto variável. Quando o mês só tinha o total de "outros", sem a lista, entra como "Outros (sem detalhe)".
- **Salário:** quando a fórmula da planilha somava os "Ganhos TI", o app separa em "Salário" + cada ganho (comissão, bônus…).
- **Guardado:** cada linha (aposentadoria, casa, outro) vira um lançamento "Guardado".
- Os lançamentos importados ficam no dia 1º do mês.
- Conferido na planilha atual: o "Restante" dos 48 meses (2023 a 2026) bate centavo por centavo com a planilha.
- Em alguns meses de 2023 e 2024, o salário foi digitado à mão e os "Ganhos TI" não entravam na conta. Por padrão o app não importa esses ganhos, para o restante continuar batendo. Na tela de importação há uma caixinha para importá-los também.
- Meses que já têm lançamento no app são pulados, então importar duas vezes não duplica nada.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html`, `style.css`, `app.js` | o app |
| `importador.js` | leitura da planilha antiga |
| `config.js` | URL e chave do seu Supabase (**preencher**) |
| `supabase.sql` | cria as tabelas e a segurança (rodar 1 vez) |
| `manifest.json`, `sw.js`, `icon-*.png` | permitem instalar como app |
| `.github/workflows/manter-ativo.yml` | ping a cada 2 dias para o Supabase não pausar |

## Limites do plano gratuito (dez/2026)

Supabase Free: 2 projetos, 500 MB de banco por projeto e sem backup automático. Seus dados de anos inteiros ocupam menos de 1 MB. Use **Ajustes → Baixar tudo em Excel** de vez em quando como backup.

## Para mudar algo depois

Edite o arquivo no GitHub (ícone de lápis) e salve. O site se atualiza sozinho em 1 ou 2 minutos.
