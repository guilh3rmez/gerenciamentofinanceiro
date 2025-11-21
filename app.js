/**
 * ============================================================
 * 🏦 PROJETO: GERENCIADOR DE FINANÇAS PESSOAIS
 * * Este projeto demonstra o ciclo completo de uma aplicação web moderna:
 * 1. Captura de dados do usuário (HTML/DOM)
 * 2. Validação e Tratamento de Erros (Lógica)
 * 3. Modelagem de Dados com Classes (POO)
 * 4. Persistência de Dados (LocalStorage)
 * 5. Renderização Dinâmica (Manipulação do DOM)
 * ============================================================
 */

// ============================================================
// 1. ESTADO DA APLICAÇÃO (State)
// ============================================================

// Esta lista é o "Coração" do app. Ela guarda todas as transações na memória RAM.
// Se a lista muda, a tela deve mudar para refletir isso (Princípio da Reatividade).
let listaTransacoes = [];


// ============================================================
// 2. MODELAGEM DE DADOS (POO)
// ============================================================

class Transacao {
    /**
     * O Constructor é a "Forma de Bolo".
     * Ele recebe os ingredientes brutos e devolve um Objeto estruturado.
     */
    constructor(descricao, valor, tipo) {
        this.descricao = descricao;
        this.valor = valor;
        this.tipo = tipo;
        
        // Gera um ID único aleatório.
        // Essencial para sabermos qual item deletar depois.
        this.id = Math.random();
    }

    /**
     * Método de Encapsulamento:
     * O objeto sabe como formatar seu próprio valor.
     * Isso tira a responsabilidade complexa de dentro do HTML.
     * NOTA: Esse método se perde ao salvar no LocalStorage (o objeto vira texto).
     */
    obterValorFormatado() {
        return this.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
}


// ============================================================
// 3. CONTROLADORES (Lógica de Negócio)
// ============================================================

/**
 * Função disparada pelo botão "Adicionar".
 * Coordena todo o processo de criar uma nova transação.
 */
function adicionarTransacao() {
    // --- ETAPA 1: CAPTURA (INPUT) ---
    // O .value pega o que foi digitado.
    // O parseFloat converte "100.50" (Texto) para 100.50 (Número).
    let valor = parseFloat(document.getElementById("valor").value);
    let descricao = document.getElementById("descricao").value;
    let tipo = document.getElementById("tipo").value;
    
    // --- ETAPA 2: O GUARDIÃO (VALIDAÇÃO) ---
    // Verificamos se os dados são ruins ANTES de continuar.
    // Se descrição for VAZIA (=== "") OU (||) valor não for número (isNaN)...
    if (descricao === "" || isNaN(valor)) {
        alert("Por favor, preencha a descrição e o valor corretamente.");
        return; // PARE! Não execute o resto da função. Matamos o processo aqui.
    }
    
    // --- ETAPA 3: CRIAÇÃO (PROCESSAMENTO) ---
    // Se passou pelo guardião, criamos o objeto usando a Classe.
    let novaTransacao = new Transacao(descricao, valor, tipo);

    // --- ETAPA 4: ARMAZENAMENTO (MEMÓRIA) ---
    // Empurramos o novo objeto para dentro do nosso Array global.
    listaTransacoes.push(novaTransacao);

    // --- ETAPA 5: ATUALIZAÇÃO (SAÍDA) ---
    // Chamamos as funções que atualizam a tela e salvam no navegador.
    atualizarLista();
    calcularSaldo();
    salvarDados(); // Salva no HD do navegador

    // Limpa os campos para facilitar a próxima digitação
    document.getElementById("descricao").value = "";
    document.getElementById("valor").value = "";
}   

/**
 * Função disparada pelo botão "X" de cada item.
 * Recebe o ID único do item que queremos remover.
 */
function deletarTransacao(idDeletar) {
    // Usamos o .filter() para criar uma NOVA lista.
    // Lógica: "Mantenha na lista todo mundo que tiver o ID DIFERENTE do idDeletar".
    listaTransacoes = listaTransacoes.filter((transacao) => {
        return transacao.id !== idDeletar;
    });

    // Como a lista mudou, precisamos redesenhar a tela e salvar o novo estado.
    atualizarLista();
    calcularSaldo();
    salvarDados();
}


// ============================================================
// 4. VISUALIZAÇÃO (Manipulação do DOM)
// ============================================================

/**
 * Função responsável por transformar os dados do Array em HTML visível.
 */
function atualizarLista() {
    let elementoLista = document.getElementById('lista-transacoes');
    let classeCss = ""; 

    // LIMPEZA: Apaga o HTML antigo para não duplicar a lista ao redesenhar.
    elementoLista.innerHTML = "";

    // LOOP: Para cada transação na memória, cria uma <li> correspondente.
    listaTransacoes.forEach((transacao) => {

        // Lógica Visual: Define a cor (verde/vermelho) baseada no tipo.
        if (transacao.tipo === "receita") {
            classeCss = "receita"; 
        } else {
            classeCss = "despesa"; 
        }

        // Formatação Manual do Valor:
        // Usamos .toFixed(2) aqui porque dados vindos do LocalStorage
        // perdem os métodos da classe, então formatamos "na mão" para garantir.
        let valorFormatado = transacao.valor.toFixed(2);

        // Template String: Monta o HTML injetando as variáveis.
        elementoLista.innerHTML += `
            <li class="${classeCss}">
                ${transacao.descricao}
                <span>R$ ${valorFormatado}</span>
                <button onclick="deletarTransacao(${transacao.id})">x</button>
            </li>
        `;
    });
}

/**
 * Função Matemática: Percorre a lista e calcula o total.
 */
function calcularSaldo() {
    let saldoTotal = 0; // Acumulador começa em zero

    listaTransacoes.forEach((transacao) => {
        if (transacao.tipo === "receita") {
            saldoTotal = saldoTotal + transacao.valor; // Soma Receita
        } else {
            saldoTotal = saldoTotal - transacao.valor; // Subtrai Despesa
        }
    });

    // Exibe o saldo no console (poderia ser num elemento HTML também)
    console.log("Saldo Final:", saldoTotal);
}


// ============================================================
// 5. PERSISTÊNCIA (Local Storage)
// ============================================================

/**
 * Salva o estado atual no "HD" do navegador.
 */
function salvarDados() {
    // O LocalStorage só aceita TEXTO.
    // JSON.stringify converte nosso Array complexo em uma String simples.
    localStorage.setItem('meus-dados', JSON.stringify(listaTransacoes));
}

/**
 * Tenta recuperar dados antigos quando a página abre.
 */
function carregarDados() {
    // Busca o texto na gaveta 'meus-dados'
    let dadosSalvos = localStorage.getItem('meus-dados');

    // Verificação de Segurança: Só tentamos converter se existirem dados (não for nulo).
    if (dadosSalvos !== null) {
        // JSON.parse faz o inverso: Converte Texto -> Array de Objetos.
        listaTransacoes = JSON.parse(dadosSalvos);
    }
    
    // Já desenha a tela com os dados recuperados.
    atualizarLista();
    calcularSaldo();
}

// ============================================================
// 6. INICIALIZAÇÃO
// ============================================================

// Chama a função de carregamento assim que o script roda.
carregarDados();