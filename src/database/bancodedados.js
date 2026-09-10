import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('financas.db');

export const Database = {
  configurarBanco: function() {
    try {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS transacoes (
          id TEXT PRIMARY KEY NOT NULL,
          nome TEXT NOT NULL,
          valor REAL NOT NULL,
          deletado INTEGER DEFAULT 0
        );
      `);
      console.log('Banco de dados e tabela configurados com sucesso!');
    } catch (error) {
      console.error('Erro ao configurar o banco de dados:', error);
    }
  },

  buscarTransacoes: function() {
    try {

      const resultado = db.getAllSync("SELECT * FROM transacoes WHERE id != 'config_limite'");
      
      return resultado.map(item => ({
        ...item,
        deletado: item.deletado === 1
      }));
    } catch (error) {
      console.error('Erro ao buscar transações do banco:', error);
      return [];
    }
  },

  inserirTransacao: function(id, nome, valor) {
    try {
      db.runSync(
        'INSERT INTO transacoes (id, nome, valor, deletado) VALUES (?, ?, ?, 0);',
        [id, nome, valor]
      );
    } catch (error) {
      console.error('Erro ao inserir transação:', error);
    }
  },

  atualizarTransacao: function(id, nome, valor, deletado) {
    try {
      const valorDeletado = deletado ? 1 : 0;
      db.runSync(
        'UPDATE transacoes SET nome = ?, valor = ?, deletado = ? WHERE id = ?;',
        [nome, valor, valorDeletado, id]
      );
    } catch (error) {
      console.error('Erro ao atualizar transação no banco:', error);
    }
  },

  excluirDefinitivamente: function(id) {
    try {
      db.runSync('DELETE FROM transacoes WHERE id = ?;', [id]);
    } catch (error) {
      console.error('Erro ao excluir transação definitivamente:', error);
    }
  },

  esvaziarLixeira: function() {
    try {
      db.runSync('DELETE FROM transacoes WHERE deletado = 1;');
      console.log('Lixeira esvaziada com sucesso!');
    } catch (error) {
      console.error('Erro ao esvaziar a lixeira no banco:', error);
    }
  },

  salvarLimite: function(valor) {
    try {
    
      db.runSync(
        "INSERT OR REPLACE INTO transacoes (id, nome, valor, deletado) VALUES ('config_limite', 'Limite Mensal', ?, 0);",
        [valor]
      );
    } catch (error) {
      console.error('Erro ao salvar limite no banco:', error);
    }
  },

  buscarLimite: function() {
    try {
      const resultado = db.getFirstSync("SELECT valor FROM transacoes WHERE id = 'config_limite'");
      return resultado ? resultado.valor : 0;
    } catch (error) {
      console.error('Erro ao buscar limite no banco:', error);
      return 0;
    }
  }
};