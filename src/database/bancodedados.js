const STORAGE_TRANSACOES = '@finas_transacoes';
const STORAGE_LIMITE = '@finas_limite';

function lerTransacoes() {
  try {
    const dados = localStorage.getItem(STORAGE_TRANSACOES);
    return dados ? JSON.parse(dados) : [];
  } catch (error) {
    console.error('Erro ao ler transações:', error);
    return [];
  }
}

function gravarTransacoes(lista) {
  try {
    localStorage.setItem(STORAGE_TRANSACOES, JSON.stringify(lista));
  } catch (error) {
    console.error('Erro ao gravar transações:', error);
  }
}

export const Database = {
  configurarBanco: function () {
    try {
      if (!localStorage.getItem(STORAGE_TRANSACOES)) {
        localStorage.setItem(STORAGE_TRANSACOES, JSON.stringify([]));
      }
      if (!localStorage.getItem(STORAGE_LIMITE)) {
        localStorage.setItem(STORAGE_LIMITE, '0');
      }
      console.log('Banco de dados Web (localStorage) configurado com sucesso!');
    } catch (error) {
      console.error('Erro ao configurar o banco de dados:', error);
    }
  },

  buscarTransacoes: function () {
    try {
      const lista = lerTransacoes();
      return lista.map((item) => ({
        ...item,
        deletado: Boolean(item.deletado),
      }));
    } catch (error) {
      console.error('Erro ao buscar transações do banco:', error);
      return [];
    }
  },

  inserirTransacao: function (id, nome, valor) {
    try {
      const lista = lerTransacoes();
      lista.push({
        id,
        nome,
        valor: Number(valor),
        deletado: false,
      });
      gravarTransacoes(lista);
    } catch (error) {
      console.error('Erro ao inserir transação:', error);
    }
  },

  atualizarTransacao: function (id, nome, valor, deletado) {
    try {
      const lista = lerTransacoes();
      const novaLista = lista.map((item) =>
        item.id === id
          ? { ...item, nome, valor: Number(valor), deletado: Boolean(deletado) }
          : item
      );
      gravarTransacoes(novaLista);
    } catch (error) {
      console.error('Erro ao atualizar transação no banco:', error);
    }
  },

  excluirDefinitivamente: function (id) {
    try {
      const lista = lerTransacoes();
      const novaLista = lista.filter((item) => item.id !== id);
      gravarTransacoes(novaLista);
    } catch (error) {
      console.error('Erro ao excluir transação definitivamente:', error);
    }
  },

  esvaziarLixeira: function () {
    try {
      const lista = lerTransacoes();
      const novaLista = lista.filter((item) => !item.deletado);
      gravarTransacoes(novaLista);
      console.log('Lixeira esvaziada com sucesso!');
    } catch (error) {
      console.error('Erro ao esvaziar a lixeira no banco:', error);
    }
  },

  salvarLimite: function (valor) {
    try {
      localStorage.setItem(STORAGE_LIMITE, String(Number(valor)));
    } catch (error) {
      console.error('Erro ao salvar limite no banco:', error);
    }
  },

  buscarLimite: function () {
    try {
      const valor = localStorage.getItem(STORAGE_LIMITE);
      return valor ? Number(valor) : 0;
    } catch (error) {
      console.error('Erro ao buscar limite no banco:', error);
      return 0;
    }
  },
};
