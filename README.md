# 💰 Finas - Controle Financeiro Pessoal

O **Finas** é um aplicativo móvel desenvolvido em React Native que ajuda seus usuários a gerenciarem seus gastos diários e manterem o orçamento mensal sob controle.

---

## 🚀 O que o Finas é capaz de fazer?

* **Definição de Teto Orçamentário:** Estipule o seu limite de gastos para o mês diretamente na tela principal. O app se encarrega de calcular tudo para você.
* **Acompanhamento em Tempo Real:** 
    * Soma automática do total gasto.
    * Cálculo automático da **porcentagem consumida** do seu limite para você nunca ser pego de surpresa.
* **Registro Rápido de Gastos:** Adicione novas despesas informando o nome e o valor de forma simples e veloz.
* **Alertas de Orçamento:** O app monitora seus gastos e exibe um alerta instantâneo caso você ultrapasse o limite estipulado, mostrando o valor exato que passou do teto.
* **Gerenciamento Inteligente (Lixeira):**
    * **Arquivamento Seguro:** Ao apagar um gasto da lista principal, ele vai para a lixeira, permitindo que você mantenha o histórico organizado sem perder os dados de imediato.
    * **Restauração Prática:** Errou ou mudou de ideia? É possível visualizar os detalhes de um item arquivado, editá-lo ou restaurá-lo diretamente para a tela principal.
    * **Navegação Fluida:** O fluxo de cancelamento inteligente mantém você dentro do contexto da lixeira enquanto navega.
    * **Esvaziamento Completo:** Um botão dedicado para deletar permanentemente todos os itens acumulados na lixeira de uma só vez.
* **Persistência Total com SQLite:** Graças à integração com banco de dados local (`expo-sqlite`), todos os seus gastos, itens da lixeira e o seu limite mensal ficam salvos com segurança no seu celular. Você pode fechar ou reiniciar o app e os seus dados continuarão lá!

---

## 🛠️ Tecnologias Utilizadas

* **React Native** (com Expo)
* **JavaScript (ES6+)**
* **Expo SQLite** (Banco de dados local síncrono)

---

## 📱 Como testar o projeto

1. Certifique-se de ter o **Expo Go** instalado no seu celular (Android/iOS).
2. Abra o projeto no ambiente do Expo (como o Expo Snack).
3. Escaneie o QR Code gerado pelo terminal ou navegador utilizando a câmera do celular ou o app Expo Go.
