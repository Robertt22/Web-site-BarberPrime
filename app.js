document.addEventListener('DOMContentLoaded', function () {

    // =====================================
    // DADOS E ESTADO DO AGENDAMENTO
    // =====================================

    let servicoSelecionado = {};
    let dataSelecionada = null;
    let horarioSelecionado = null;

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    let mesAtual = hoje.getMonth();
    let anoAtual = hoje.getFullYear();

    const horarios = [
        '09:00', '09:30', '10:00', '10:30',
        '11:00', '11:30', '12:00', '13:00',
        '13:30', '14:00', '14:30', '15:00',
        '15:30', '16:00'
    ];

    const meses = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril',
        'Maio', 'Junho', 'Julho', 'Agosto',
        'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    // Armazenamento temporário dos horários ocupados
    const horariosOcupados = {};

    // REFERÊNCIA AO MODAL DO BOOTSTRAP
    const modalElemento = document.getElementById('modalAgendamento');

    const modal = bootstrap.Modal.getOrCreateInstance(modalElemento);


    // =====================================
    // SELECIONAR SERVIÇO
    // =====================================

    document.querySelectorAll('.btn-selecionar-servico').forEach(botao => {

        botao.addEventListener('click', function () {

            servicoSelecionado = {
                nome: this.dataset.nome,
                preco: Number(this.dataset.preco)
            };

            dataSelecionada = null;
            horarioSelecionado = null;

            mesAtual = hoje.getMonth();
            anoAtual = hoje.getFullYear();

            mostrarEtapa('etapaCalendario');

            gerarCalendario();

            modal.show();

        });

    });


    // =====================================
    // CONTROLAR ETAPAS
    // =====================================

    function mostrarEtapa(etapa) {

        document.querySelectorAll(
            '#modalAgendamento .modal-body section'
        ).forEach(secao => {

            secao.hidden = true;

        });

        document.getElementById(etapa).hidden = false;

    }


    // =====================================
    // REGRAS DE DISPONIBILIDADE DO CALENDÁRIO
    // =====================================

    function diaDisponivel(data) {

        return data >= hoje && data.getDay() !== 0;

    }


    // =====================================
    // GERAR CALENDÁRIO
    // =====================================

    function gerarCalendario() {

        const calendario = document.getElementById('calendarioDias');

        calendario.innerHTML = '';

        document.getElementById('tituloMes').textContent =
            `${meses[mesAtual]} ${anoAtual}`;

        const primeiroDia = new Date(anoAtual, mesAtual, 1);

        const totalDias = new Date(
            anoAtual,
            mesAtual + 1,
            0
        ).getDate();

        const diasSemana = [
            'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'
        ];

        // CABEÇALHO DOS DIAS DA SEMANA
        diasSemana.forEach(dia => {

            const elemento = document.createElement('div');

            elemento.className = 'dia-semana';

            elemento.textContent = dia;

            calendario.appendChild(elemento);

        });

        // ESPAÇOS ANTES DO PRIMEIRO DIA
        for (let i = 0; i < primeiroDia.getDay(); i++) {

            const vazio = document.createElement('div');

            calendario.appendChild(vazio);

        }

        // DIAS DO MÊS
        for (let dia = 1; dia <= totalDias; dia++) {

            const data = new Date(anoAtual, mesAtual, dia);

            const disponivel = diaDisponivel(data);

            const botao = document.createElement('button');

            botao.type = 'button';

            botao.textContent = dia;

            botao.className = 'calendario-dia';

            botao.classList.add(
                disponivel ? 'disponivel' : 'indisponivel'
            );

            botao.disabled = !disponivel;

            // CLIQUE NO DIA
            botao.addEventListener('click', function () {

                dataSelecionada = data;

                calendario.querySelectorAll('.calendario-dia')
                    .forEach(item => {

                        item.classList.remove('selecionado');

                    });

                botao.classList.add('selecionado');

                gerarHorarios();

                mostrarEtapa('etapaHorarios');

            });

            calendario.appendChild(botao);

        }

    }


    // =====================================
    // BOTÃO MÊS ANTERIOR
    // =====================================

    document.getElementById('mesAnterior').addEventListener('click', function () {

        if (
            anoAtual === hoje.getFullYear() &&
            mesAtual === hoje.getMonth()
        ) {
            return;
        }

        mesAtual--;

        if (mesAtual < 0) {

            mesAtual = 11;

            anoAtual--;

        }

        gerarCalendario();

    });


    // =====================================
    // BOTÃO PRÓXIMO MÊS
    // =====================================

    document.getElementById('mesProximo').addEventListener('click', function () {

        mesAtual++;

        if (mesAtual > 11) {

            mesAtual = 0;

            anoAtual++;

        }

        gerarCalendario();

    });


    // =====================================
    // CONVERSÃO DA DATA PARA O FORMATO AAAA-MM-DD
    // =====================================

    function formatarData(data) {

        const ano = data.getFullYear();

        const mes = String(data.getMonth() + 1).padStart(2, '0');

        const dia = String(data.getDate()).padStart(2, '0');

        return `${ano}-${mes}-${dia}`;

    }


    // =====================================
    // CONSULTA AOS HORÁRIOS JÁ MARCADOS NA SESSÃO ATUAL
    // =====================================

    function horarioOcupado(data, horario) {

        return (horariosOcupados[data] || []).includes(horario);

    }


    // =====================================
    // CRIAÇÃO DINÂMICA DA LISTA DE HORÁRIOS
    // =====================================

    function gerarHorarios() {

        const lista = document.getElementById('listaHorarios');

        lista.innerHTML = '';

        document.getElementById('dataEscolhida').textContent =
            dataSelecionada.toLocaleDateString('pt-BR');

        const dataISO = formatarData(dataSelecionada);

        horarios.forEach(horario => {

            const ocupado = horarioOcupado(dataISO, horario);

            const coluna = document.createElement('div');

            coluna.className = 'col-6 col-md-3';

            const botao = document.createElement('button');

            botao.type = 'button';

            botao.className = 'horario';

            botao.textContent = horario;

            botao.disabled = ocupado;

            if (ocupado) {

                botao.style.opacity = '.35';

            }

            // CLIQUE NO HORÁRIO
            botao.addEventListener('click', function () {

                if (ocupado) return;

                horarioSelecionado = horario;

                mostrarConfirmacao();

            });

            coluna.appendChild(botao);

            lista.appendChild(coluna);

        });

    }


    // =====================================
    // MONTAGEM DO RESUMO ANTES DA ESCOLHA DO PAGAMENTO
    // =====================================

    function mostrarConfirmacao() {

        const resumo = document.getElementById('resumoPedido');

        resumo.innerHTML = '';

        const itens = [
            ['Serviço', servicoSelecionado.nome],
            ['Preço', `R$ ${servicoSelecionado.preco.toFixed(2)}`],
            ['Data', dataSelecionada.toLocaleDateString('pt-BR')],
            ['Horário', horarioSelecionado]
        ];

        itens.forEach(([titulo, valor]) => {

            const li = document.createElement('li');

            li.className = 'list-group-item';

            const strong = document.createElement('strong');

            strong.textContent = titulo + ': ';

            strong.className = 'text-light';

            li.append(strong, document.createTextNode(valor));

            resumo.appendChild(li);

        });

        mostrarEtapa('etapaConfirmacao');

    }


    // =====================================
    // BOTÕES VOLTAR
    // =====================================

    // Voltar para o calendário
    document.getElementById('btnVoltarCalendario')
        .addEventListener('click', function () {

            gerarCalendario();

            mostrarEtapa('etapaCalendario');

        });


    // Voltar para os horários
    document.getElementById('btnVoltarHorarios')
        .addEventListener('click', function () {

            gerarHorarios();

            mostrarEtapa('etapaHorarios');

        });


    // Voltar para a confirmação
    document.getElementById('btnVoltarConfirmacao')
        .addEventListener('click', function () {

            mostrarEtapa('etapaConfirmacao');

        });


    // =====================================
    // BOTÃO CONFIRMAR PEDIDO
    // =====================================

    document.getElementById('btnConfirmarPedido')
        .addEventListener('click', function () {

            mostrarEtapa('etapaPagamento');

        });


    // =====================================
    // REGISTRO LOCAL DO HORÁRIO E EXIBIÇÃO DA CONFIRMAÇÃO FINAL
    // =====================================

    window.finalizarAgendamento = function (pagamento) {

        const dataISO = formatarData(dataSelecionada);

        // VERIFICAR SE O HORÁRIO AINDA ESTÁ LIVRE
        if (horarioOcupado(dataISO, horarioSelecionado)) {

            alert('Horário indisponível. Escolha outro.');

            gerarHorarios();

            mostrarEtapa('etapaHorarios');

            return;

        }

        // REGISTRAR HORÁRIO COMO OCUPADO
        if (!horariosOcupados[dataISO]) {

            horariosOcupados[dataISO] = [];

        }

        horariosOcupados[dataISO].push(horarioSelecionado);


        // GERAR RESUMO FINAL
        const resumoFinal = document.getElementById('resumoFinal');

        resumoFinal.innerHTML = '';

        const itens = [
            ['Serviço', servicoSelecionado.nome],
            ['Valor', `R$ ${servicoSelecionado.preco.toFixed(2)}`],
            ['Data', dataSelecionada.toLocaleDateString('pt-BR')],
            ['Horário', horarioSelecionado],
            ['Pagamento', pagamento]
        ];

        itens.forEach(([titulo, valor]) => {

            const p = document.createElement('p');

            const strong = document.createElement('strong');

            strong.textContent = titulo + ': ';

            p.append(strong, document.createTextNode(valor));

            resumoFinal.appendChild(p);

        });

        // ABRIR TELA DE FINALIZAÇÃO
        mostrarEtapa('etapaFinalizacao');

    };

});
