# 💰 Finas - Controle Financeiro Pessoal

O **Finas** é um sistema desenvolvido originalmente em React Native (no Expo Snack) e adaptado para **Web / Desktop** com React Native Web, ajudando seus usuários a gerenciarem seus gastos diários e manterem o orçamento mensal sob controle direto pelo navegador.



https://github.com/user-attachments/assets/5af5df5b-6d3c-47de-958c-a4b585f54b7d





---

## 🚀 O que o Finas é capaz de fazer?

* **Definição de Teto Orçamentário:** Estipule o seu limite de gastos para o mês diretamente na tela principal. O sistema se encarrega de calcular tudo para você.
* **Acompanhamento em Tempo Real:**
  * Soma automática do total gasto.
  * Cálculo automático da porcentagem consumida do seu limite para você nunca ser pego de surpresa.
* **Registro Rápido de Gastos:** Adicione novas despesas informando o nome e o valor de forma simples e veloz.
* **Alertas de Orçamento:** O sistema monitora seus gastos e exibe avisos visuais na tela tanto ao se aproximar quanto ao ultrapassar o limite estipulado, mostrando o valor exato que passou do teto.
* **Gerenciamento Inteligente (Lixeira):**
  * **Arquivamento Seguro:** Ao apagar um gasto da lista principal, ele vai para a lixeira, permitindo que você mantenha o histórico organizado sem perder os dados de imediato.
  * **Restauração Prática:** Errou ou mudou de ideia? É possível visualizar os detalhes de um item arquivado, editá-lo ou restaurá-lo diretamente para a tela principal.
  * **Navegação Fluida:** O fluxo de cancelamento inteligente mantém você dentro do contexto da lixeira enquanto navega.
  * **Esvaziamento Completo:** Um botão dedicado para deletar permanentemente todos os itens acumulados na lixeira de uma só vez.
* **Persistência Total de Dados:** Originalmente construído com `expo-sqlite` para celular, o sistema foi adaptado para utilizar a Web Storage API (`localStorage`) do navegador. Assim, todos os seus gastos, itens da lixeira e o seu limite mensal ficam salvos localmente com segurança no seu computador.

---

## 🛠️ Tecnologias Utilizadas

* **React Native** & **Expo**
* **React Native Web** (Execução direta em navegadores Desktop)
* **JavaScript (ES6+)**
* **Web Storage API (`localStorage`)** *(substituindo o `expo-sqlite` na versão Web)*

---

## 💻 O site se encontra clicando nesse link

https://jhonatabarbosa-dev.github.io/Finas/


