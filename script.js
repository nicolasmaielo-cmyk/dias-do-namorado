/**
 * SISTEMA NARRATIVO INTERATIVO - OPERAÇÃO SECRETA
 * Desenvolvido sob medida para a experiência de investigação de Estela.
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // Configurações Globais de Dados e Respostas de Enigmas
    const CONFIG = {
        targetPassword: "paz",
        targetFinalDate: new Date("2026-06-12T20:00:00").getTime(),
        riddle4Answer: "CANELONE",
        riddle5Answer: "BRIGADEIRO"
    };

    /**
     * SUPORTE A SONS OPCIONAIS
     * Para ativar, coloque os arquivos de áudio na mesma pasta do projeto:
     *   - success.mp3  → tocado ao acertar um enigma ou desbloquear uma fase
     *   - error.mp3    → tocado ao errar um enigma ou tentar acesso negado
     *   - terminal.mp3 → tocado ao abrir a análise final (fase 9)
     * O sistema funciona normalmente mesmo sem os arquivos de áudio.
     */
    const SOUNDS = {
        success: new Audio("success.mp3"),
        error:   new Audio("error.mp3"),
        terminal: new Audio("terminal.mp3")
    };
    // Pré-configura volume discreto para não sobrepor a experiência
    Object.values(SOUNDS).forEach(s => { s.volume = 0.45; });

    function playSound(name) {
        try {
            const snd = SOUNDS[name];
            if (snd) { snd.currentTime = 0; snd.play().catch(() => {}); }
        } catch (e) { /* Sons são opcionais; ignora erros silenciosamente */ }
    }

    // Estado da Aplicação Mapeado por Fases
    let appState = {
        currentPhase: 1,
        errorsPhase4: 0,
        errorsPhase5: 0
    };

    // Mapeamento de Elementos de Interface do DOM
    const DOM = {
        screenAuth: document.getElementById("screen-auth"),
        screenLoading: document.getElementById("screen-loading"),
        screenDashboard: document.getElementById("screen-dashboard"),
        screenFinal: document.getElementById("screen-final"),
        
        bootSequence: document.getElementById("boot-sequence"),
        loginForm: document.getElementById("login-form"),
        passwordField: document.getElementById("password-field"),
        btnLogin: document.getElementById("btn-login"),
        authError: document.getElementById("auth-error"),
        loadingSequence: document.getElementById("loading-sequence"),
        
        progressBar: document.getElementById("main-progress-bar"),
        progressPercentage: document.getElementById("progress-percentage"),
        
        days: document.getElementById("days"),
        hours: document.getElementById("hours"),
        minutes: document.getElementById("minutes"),
        seconds: document.getElementById("seconds"),
        
        envelope: document.getElementById("manuscript-envelope"),
        envelopeNotice: document.getElementById("envelope-notice")
    };

    // --- EASTER EGG: 5 cliques no título "DOSSIÊ CLASSIFICADO" ---
    let titleClickCount = 0;
    const glitchTitle = document.querySelector("h1.glitch");
    const secretModal = document.getElementById("secret-modal");
    const btnCloseSecret = document.getElementById("btn-close-secret");

    if (glitchTitle) {
        glitchTitle.style.cursor = "default";
        glitchTitle.addEventListener("click", () => {
            titleClickCount++;
            if (titleClickCount >= 5) {
                titleClickCount = 0;
                secretModal.classList.remove("hidden");
            }
        });
    }

    btnCloseSecret.addEventListener("click", () => {
        secretModal.classList.add("hidden");
    });

    // Inicialização Automatizada da Sequência de Boot Inicial
    runBootSequence();

    /**
     * EFETUA O EFEITO DE MÁQUINA DE ESCREVER (TYPEWRITER COMPACTO E FLUIDO)
     * @param {HTMLElement} element - Elemento que receberá o texto.
     * @param {string} text - Texto a ser impresso.
     * @param {number} speed - Intervalo de tempo entre caracteres (ms).
     * @param {function} callback - Função opcional executada ao término.
     */
    function typeWriter(element, text, speed, callback) {
        let i = 0;
        element.innerHTML = "";
        
        // Cursor piscante exibido durante a digitação
        const cursor = document.createElement("span");
        cursor.className = "typewriter-cursor";
        cursor.textContent = "█";
        element.appendChild(cursor);

        function type() {
            if (i < text.length) {
                // Preserva tags HTML básicas como quebras de linha (<br>)
                if (text.substr(i, 4) === "<br>") {
                    cursor.insertAdjacentHTML("beforebegin", "<br>");
                    i += 4;
                } else {
                    cursor.insertAdjacentText("beforebegin", text.charAt(i));
                    i++;
                }
                setTimeout(type, speed);
            } else {
                // Remove o cursor ao terminar de digitar
                cursor.remove();
                if (callback) callback();
            }
        }
        type();
    }

    /**
     * TELA 1: SEQUÊNCIA DE INICIALIZAÇÃO DO TERMINAL (BOOT)
     */
    function runBootSequence() {
        const textBoot = "Iniciando sistema...\nAcessando banco de dados...\nVerificando registros...\nLocalizando investigação...\nInvestigação encontrada.";
        typeWriter(DOM.bootSequence, textBoot, 35, () => {
            setTimeout(() => {
                DOM.bootSequence.classList.add("hidden");
                DOM.loginForm.classList.remove("hidden");
                DOM.passwordField.focus();
            }, 800);
        });
    }

    /**
     * GERENCIAMENTO DA AUTENTICAÇÃO COM TRATAMENTO DE ERROS CUSTOMIZADOS
     */
    DOM.btnLogin.addEventListener("click", validateAuthentication);
    DOM.passwordField.addEventListener("keypress", (e) => {
        if (e.key === "Enter") validateAuthentication();
    });

    function validateAuthentication() {
        const enteredText = DOM.passwordField.value.trim().toLowerCase();
        
        if (enteredText === CONFIG.targetPassword) {
            // Sucesso na Entrada: Iniciar Sequência Logística de Carregamento
            DOM.screenAuth.classList.remove("active");
            DOM.screenLoading.classList.add("active");
            runLoadingSequence();
        } else {
            // Falha na Entrada: Aplicar Efeito Visual "ACESSO NEGADO" Vermelho
            playSound("error");
            DOM.authError.textContent = "ACESSO NEGADO";
            DOM.passwordField.classList.add("shake-error");
            
            // Remove as classes de animação após a conclusão do efeito de vibração
            setTimeout(() => {
                DOM.passwordField.classList.remove("shake-error");
            }, 400);
            
            DOM.passwordField.value = "";
            DOM.passwordField.focus();
        }
    }

    /**
     * TELA 2: ANIMAÇÃO DE CARREGAMENTO SEGURO DOS ARQUIVOS DO DOSSIÊ
     */
    function runLoadingSequence() {
        const textLoading = "Conectando...\nRecuperando arquivos...\nDescriptografando registros...\nValidando acesso...\nAcesso concedido.";
        typeWriter(DOM.loadingSequence, textLoading, 40, () => {
            setTimeout(() => {
                DOM.screenLoading.classList.remove("active");
                DOM.screenDashboard.classList.add("active");
                // Inicializa Componentes do Painel de Investigação
                startCountdownTimer();
                initializePhaseFlows();
            }, 1000);
        });
    }

    /**
     * ATUALIZAÇÃO SÍNCRONA EM TEMPO REAL DO CRONÔMETRO REGRESSIVO DA OPERAÇÃO
     */
    function startCountdownTimer() {
        function updateClock() {
            const now = new Date().getTime();
            const difference = CONFIG.targetFinalDate - now;

            if (difference <= 0) {
                DOM.days.textContent = "00";
                DOM.hours.textContent = "00";
                DOM.minutes.textContent = "00";
                DOM.seconds.textContent = "00";
                return;
            }

            const d = Math.floor(difference / (1000 * 60 * 60 * 24));
            const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((difference % (1000 * 60)) / 1000);

            DOM.days.textContent = d.toString().padStart(2, "0");
            DOM.hours.textContent = h.toString().padStart(2, "0");
            DOM.minutes.textContent = m.toString().padStart(2, "0");
            DOM.seconds.textContent = s.toString().padStart(2, "0");
        }
        
        updateClock();
        setInterval(updateClock, 1000);
    }

    /**
     * CONTROLE LOGÍSTICO DAS MUDANÇAS DE PROGRESSO DA INVESTIGAÇÃO
     * Mapeia cada passo para uma proporção exata da barra de progresso.
     */
    const progressMapping = {
        1: "10%",
        2: "25%",
        3: "40%",
        4: "60%",
        5: "80%",
        6: "85%",
        7: "90%",
        8: "95%",
        9: "100%"
    };

    function advanceProgressBar(phase) {
        if (progressMapping[phase]) {
            const percentage = progressMapping[phase];
            DOM.progressBar.style.width = percentage;
            DOM.progressPercentage.textContent = percentage;
        }
    }

    function switchPhaseView(currentId, nextId) {
        const currentCard = document.getElementById(`phase-${currentId}`);
        const nextCard = document.getElementById(`phase-${nextId}`);

        // Flash cinematográfico na troca de fase
        const flash = document.createElement("div");
        flash.className = "phase-transition-flash";
        document.querySelector(".phase-display-box").appendChild(flash);
        setTimeout(() => flash.remove(), 350);
        
        currentCard.classList.remove("active");
        nextCard.classList.add("active");
        
        appState.currentPhase = nextId;
        advanceProgressBar(nextId);

        // Scroll automático ao topo — essencial no mobile
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    /**
     * INICIALIZAÇÃO INDIVIDUALIZADA DOS EVENTOS E FLUXOS DE CADA FASE
     */
    function initializePhaseFlows() {
        
        // --- FASE 1: Dossiê Inicial ---
        const p1Text = "Uma investigação iniciada em 04/06/2022.\nAo longo dos anos diversos registros foram coletados.\nUma pessoa específica passou a aparecer repetidamente em todos os relatórios.";
        const btnP1 = document.getElementById("btn-p1");
        typeWriter(document.querySelector(".text-typewriter-p1"), p1Text, 30, () => {
            btnP1.classList.remove("hidden");
        });
        
        btnP1.addEventListener("click", () => {
            switchPhaseView(1, 2);
            runPhase2Flow();
        });
    }

    // --- FASE 2: Registro Histórico ---
    function runPhase2Flow() {
        const p2Text = "Evento considerado o ponto de origem da investigação.\nDesde então a suspeita passou a aparecer repetidamente nos relatórios mercadológicos e registros pessoais analisados.";
        const btnP2 = document.getElementById("btn-p2");
        typeWriter(document.querySelector(".long-text-p2"), p2Text, 30, () => {
            btnP2.classList.remove("hidden");
        });

        btnP2.addEventListener("click", () => {
            switchPhaseView(2, 3);
            runPhase3Flow();
        });
    }

    // --- FASE 3: Perfil Crítico da Suspeita ---
    function runPhase3Flow() {
        const traits = document.querySelectorAll("#suspect-traits .trait-item");
        const btnP3 = document.getElementById("btn-p3");
        
        // Apresentação sequencial com mensagens cinematográficas antes de cada característica
        let baseDelay = 0;
        traits.forEach((trait, index) => {
            const analyzeDelay = baseDelay + 400;
            const foundDelay   = analyzeDelay + 900;
            const revealDelay  = foundDelay + 700;

            // Cria o elemento de status "ANALISANDO PERFIL..."
            setTimeout(() => {
                const statusEl = document.createElement("li");
                statusEl.className = "trait-item trait-status-msg reveal";
                statusEl.style.color = "#888";
                statusEl.style.fontSize = "9pt";
                statusEl.style.fontStyle = "italic";
                statusEl.textContent = "ANALISANDO PERFIL...";
                trait.parentNode.insertBefore(statusEl, trait);
            }, analyzeDelay);

            // Substitui por "REGISTRO ENCONTRADO"
            setTimeout(() => {
                const all = trait.parentNode.querySelectorAll(".trait-status-msg");
                const current = all[all.length - 1];
                if (current) {
                    current.textContent = "REGISTRO ENCONTRADO";
                    current.style.color = "var(--terminal-green)";
                }
            }, foundDelay);

            // Remove a mensagem de status e revela a característica real
            setTimeout(() => {
                const all = trait.parentNode.querySelectorAll(".trait-status-msg");
                const current = all[all.length - 1];
                if (current) current.remove();
                trait.classList.add("reveal");
                
                if (index === traits.length - 1) {
                    setTimeout(() => {
                        btnP3.classList.remove("hidden");
                    }, 600);
                }
            }, revealDelay);

            baseDelay = revealDelay + 300;
        });

        btnP3.addEventListener("click", () => {
            switchPhaseView(3, 4);
        });
    }

    // --- FASE 4: Enigma - Arquivo Gastronômico ---
    const btnP4 = document.getElementById("btn-p4");
    const inputP4 = document.getElementById("riddle-4-input");
    const errorP4 = document.getElementById("riddle-4-error");
    const extraClue4 = document.getElementById("extra-clue-4");

    function checkRiddle4() {
        const answer = inputP4.value.trim().toUpperCase();
        if (answer === CONFIG.riddle4Answer || answer === "CANELLONI") {
            playSound("success");
            errorP4.textContent = "";
            // Feedback verde de confirmação antes de avançar
            inputP4.style.borderColor = "var(--terminal-green)";
            inputP4.style.boxShadow = "0 0 12px var(--terminal-green-glow)";
            errorP4.style.color = "var(--terminal-green)";
            errorP4.textContent = "ITEM CONFIRMADO";
            setTimeout(() => {
                inputP4.style.borderColor = "";
                inputP4.style.boxShadow = "";
                errorP4.style.color = "";
                switchPhaseView(4, 5);
            }, 600);
        } else {
            playSound("error");
            appState.errorsPhase4++;
            inputP4.classList.add("shake-error");
            setTimeout(() => inputP4.classList.remove("shake-error"), 400);
            
            const maxErrors = 3;
            const remaining = maxErrors - appState.errorsPhase4;
            if (remaining > 0) {
                errorP4.textContent = `VERIFICAÇÃO FALHOU: ITEM INCORRETO. TENTATIVA ${appState.errorsPhase4}/${maxErrors}`;
            } else {
                errorP4.textContent = "VERIFICAÇÃO FALHOU: ITEM INCORRETO.";
            }
            
            // Ativação automática de dica extra após 3 tentativas inválidas
            if (appState.errorsPhase4 >= 3) {
                extraClue4.classList.remove("hidden");
            }
        }
    }

    btnP4.addEventListener("click", checkRiddle4);
    inputP4.addEventListener("keypress", (e) => { if (e.key === "Enter") checkRiddle4(); });

    // --- FASE 5: Enigma - Documento 22-B ---
    const btnP5 = document.getElementById("btn-p5");
    const inputP5 = document.getElementById("riddle-5-input");
    const errorP5 = document.getElementById("riddle-5-error");
    const extraClue5 = document.getElementById("extra-clue-5");

    function checkRiddle5() {
        const answer = inputP5.value.trim().toUpperCase();
        if (answer === CONFIG.riddle5Answer) {
            playSound("success");
            errorP5.textContent = "";
            // Feedback verde de confirmação antes de avançar
            inputP5.style.borderColor = "var(--terminal-green)";
            inputP5.style.boxShadow = "0 0 12px var(--terminal-green-glow)";
            errorP5.style.color = "var(--terminal-green)";
            errorP5.textContent = "ITEM CONFIRMADO";
            setTimeout(() => {
                inputP5.style.borderColor = "";
                inputP5.style.boxShadow = "";
                errorP5.style.color = "";
                switchPhaseView(5, 6);
            }, 600);
        } else {
            playSound("error");
            appState.errorsPhase5++;
            inputP5.classList.add("shake-error");
            setTimeout(() => inputP5.classList.remove("shake-error"), 400);
            
            const maxErrors = 3;
            const remaining = maxErrors - appState.errorsPhase5;
            if (remaining > 0) {
                errorP5.textContent = `VERIFICAÇÃO FALHOU: ITEM INCORRETO. TENTATIVA ${appState.errorsPhase5}/${maxErrors}`;
            } else {
                errorP5.textContent = "VERIFICAÇÃO FALHOU: ITEM INCORRETO.";
            }
            
            if (appState.errorsPhase5 >= 3) {
                extraClue5.classList.remove("hidden");
            }
        }
    }

    btnP5.addEventListener("click", checkRiddle5);
    inputP5.addEventListener("keypress", (e) => { if (e.key === "Enter") checkRiddle5(); });

    // --- FASE 6: Documento Manuscrito Restrito ---
    const btnP6 = document.getElementById("btn-p6");
    btnP6.addEventListener("click", () => {
        DOM.envelope.classList.add("shake-error");
        setTimeout(() => DOM.envelope.classList.remove("shake-error"), 400);
        DOM.envelopeNotice.textContent = "ACESSO BLOQUEADO: EXIGE VALIDAÇÃO PRESENCIAL BIOMÉTRICA.";
        
        // Transiciona suavemente para o próximo passo após a exibição do bloqueio lógico
        setTimeout(() => {
            switchPhaseView(6, 7);
        }, 2200);
    });

    // --- FASE 7: Arquivo Oculto X-17 ---
    const btnP7 = document.getElementById("btn-p7");
    const areaX17 = document.getElementById("x17-dynamic-area");
    btnP7.addEventListener("click", () => {
        areaX17.innerHTML = `<p class="alert-danger-text">CONTEÚDO REMOVIDO</p>
                             <p class="alert-reason">Motivo: Informação emocionalmente perigosa detectada nos servidores.</p>`;
        
        setTimeout(() => {
            switchPhaseView(7, 8);
        }, 2500);
    });

    // --- FASE 8: Setor de Dados Corrompido ---
    const btnP8 = document.getElementById("btn-p8");
    const areaP8 = document.getElementById("p8-dynamic-area");
    btnP8.addEventListener("click", () => {
        areaP8.innerHTML = `<p class="alert-danger-text">ERRO 404</p>
                            <p class="alert-reason">Motivo: Excesso de sentimentos detectado na estrutura central.</p>`;
        
        setTimeout(() => {
            switchPhaseView(8, 9);
            runPhase9Cinematic();
        }, 2500);
    });

    // --- FASE 9: Análise Operacional Final (Sequência Cinematográfica) ---
    function runPhase9Cinematic() {
        playSound("terminal");
        const container = document.getElementById("cinematic-container");
        const btnP9 = document.getElementById("btn-p9");
        
        // Definição cronometrada dos blocos de texto narrativos
        const scriptsNarrativa = [
            { text: "Após anos de observação exaustiva...", delay: 1000 },
            { text: "Após centenas de conversas analisadas...", delay: 3500 },
            { text: "Após incontáveis evidências reunidas no registro...", delay: 6000 },
            { text: "Uma conclusão definitiva e incontestável foi alcançada.", delay: 8500 },
            { text: "CLASSIFICAÇÃO DO ARQUIVO: ULTRASSECRETO", delay: 11000, isAlert: true },
            { text: "A conclusão definitiva não pode ser transmitida por vias digitais regulamentares devido ao alto teor de sensibilidade.", delay: 14000 },
            { text: "LOCAL HISTÓRICO DA ENTREGA E ENCERRAMENTO DA OPERAÇÃO:", delay: 17500, isImportant: true },
            { text: "LOCAL IDENTIFICADO...", delay: 19000, isSuspense: true },
            { text: "VALIDANDO COORDENADAS...", delay: 21200, isSuspense: true },
            { isLocationCard: true, delay: 23500 },
            { text: "Compareça pontualmente ao local determinado para o encerramento oficial da operação de inteligência.", delay: 26000 }
        ];

        scriptsNarrativa.forEach((item) => {
            setTimeout(() => {
                // Escurecimento gradual do plano de fundo para imersão cinematográfica
                if (item.delay === 6000) DOM.screenDashboard.classList.add("bg-darken-1");
                if (item.delay === 11000) DOM.screenDashboard.classList.add("bg-darken-2");
                if (item.delay === 17500) DOM.screenDashboard.classList.add("bg-darken-3");

                if (item.isLocationCard) {
                    const card = document.createElement("div");
                    card.className = "cinematic-location cinematic-line";
                    card.innerHTML = `<p><strong>LOCAL:</strong> CASA DA VOVÓ</p>
                                      <p><strong>DATA DE APRESENTAÇÃO:</strong> 12/06/2026</p>
                                      <p><strong>HORÁRIO OPERACIONAL:</strong> 20:00</p>`;
                    container.appendChild(card);
                    setTimeout(() => card.classList.add("visible"), 50);
                } else {
                    const line = document.createElement("p");
                    line.className = "cinematic-line";
                    if (item.isAlert) line.style.color = "var(--error-red)";
                    if (item.isImportant) line.className += " cinematic-important";
                    if (item.isSuspense) { line.style.color = "#e6a23c"; line.style.letterSpacing = "2px"; line.style.fontStyle = "italic"; }
                    line.textContent = item.text;
                    container.appendChild(line);
                    setTimeout(() => line.classList.add("visible"), 50);
                }
                
                // Rola a visualização automaticamente para acompanhar o texto surgindo no celular
                container.scrollTop = container.scrollHeight;

            }, item.delay);
        });

        // Liberação do botão de encerramento total ao final da linha narrativa
        setTimeout(() => {
            btnP9.classList.remove("hidden");
        }, 29500);

        btnP9.addEventListener("click", () => {
            DOM.screenDashboard.classList.remove("active");
            DOM.screenFinal.classList.add("active");
            runFinalSequence();
        });
    }

    // --- TELA FINAL: Encerramento e Shutdown do Terminal ---
    function runFinalSequence() {
        const textFinal = "Investigação encerrada.\nTodos os dados foram processados.\nConclusão armazenada.\nTransmissão final indisponível.\nAté breve, agente Estela.";
        typeWriter(DOM.finalSequence, textFinal, 60);
    }
});