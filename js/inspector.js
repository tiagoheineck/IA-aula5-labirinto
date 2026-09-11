/**
 * INSPECTOR.JS - Renderizador Visual da Grade e Inspetor de Estruturas de Dados
 * para "Quem Mexeu no Meu Queijo?"
 */

class VisualInspector {
    constructor() {
        this.gridContainer = document.getElementById('gridContainer');
        this.frontierContainer = document.getElementById('frontierContainer');
        this.visitedContainer = document.getElementById('visitedContainer');
        this.structTypeName = document.getElementById('structTypeName');
        this.structHeaderInfo = document.getElementById('structHeaderInfo');
        
        // Tags de informação
        this.currentStepTag = document.getElementById('currentStepTag');
        this.nodesExpandedTag = document.getElementById('nodesExpandedTag');
        this.frontierSizeTag = document.getElementById('frontierSizeTag');
        this.pathCostTag = document.getElementById('pathCostTag');

        // Log e conceitos
        this.actionTitle = document.getElementById('actionTitle');
        this.actionDescription = document.getElementById('actionDescription');
        this.conceptText = document.getElementById('conceptText');
        this.quoteText = document.getElementById('quoteText');

        // Citações famosas do livro "Quem Mexeu no Meu Queijo?"
        this.bookQuotes = [
            "\"O que você faria se não tivesse medo?\"",
            "\"Note as pequenas mudanças cedo, isso ajuda a se adaptar às grandes mudanças que virão.\"",
            "\"Se você não mudar, vai extinguir-se.\"",
            "\"Cheirar o queijo com frequência para saber quando ele está ficando velho.\"",
            "\"O movimento em uma nova direção ajuda você a encontrar um novo queijo.\"",
            "\"Quando você supera seu medo, sente-se livre.\"",
            "\"Imaginar-se saboreando o novo queijo antes mesmo de encontrá-lo conduz a ele.\""
        ];
    }

    /**
     * Atualiza a citação do livro no topo
     */
    rotateQuote() {
        const randomIndex = Math.floor(Math.random() * this.bookQuotes.length);
        if (this.quoteText) {
            this.quoteText.textContent = this.bookQuotes[randomIndex];
        }
    }

    /**
     * Renderiza a grade HTML do labirinto
     */
    renderGrid(mazeGrid, currentStepState = null, onCellClick = null) {
        this.gridContainer.innerHTML = '';
        this.gridContainer.style.gridTemplateRows = `repeat(${mazeGrid.rows}, 36px)`;
        this.gridContainer.style.gridTemplateColumns = `repeat(${mazeGrid.cols}, 36px)`;

        const frontierSet = new Set();
        const frontierCostMap = new Map();
        if (currentStepState && currentStepState.frontier) {
            for (const item of currentStepState.frontier) {
                const key = `${item.x},${item.y}`;
                frontierSet.add(key);
                frontierCostMap.set(key, item);
            }
        }

        const visitedSet = currentStepState ? currentStepState.visited : new Set();
        const currentNode = currentStepState ? currentStepState.currentNode : null;
        const pathSet = new Set();
        if (currentStepState && currentStepState.path) {
            for (const p of currentStepState.path) {
                pathSet.add(`${p.x},${p.y}`);
            }
        }

        for (let r = 0; r < mazeGrid.rows; r++) {
            for (let c = 0; c < mazeGrid.cols; c++) {
                const cellData = mazeGrid.getCell(r, c);
                const cellKey = `${r},${c}`;
                
                const cellEl = document.createElement('div');
                cellEl.classList.add('grid-cell');
                cellEl.dataset.row = r;
                cellEl.dataset.col = c;

                // Tipo base da célula
                if (cellData.type === 'wall') {
                    cellEl.classList.add('cell-wall');
                } else if (cellData.type === 'weight') {
                    cellEl.classList.add('cell-weight');
                } else if (cellData.type === 'start') {
                    cellEl.classList.add('cell-start');
                    cellEl.innerHTML = '🐀'; // Kip (Haw)
                    cellEl.title = "Posto C (Início: Kip)";
                } else if (cellData.type === 'goal') {
                    cellEl.classList.add('cell-goal');
                    cellEl.innerHTML = '🧀'; // Posto N
                    cellEl.title = "Posto N (Meta: Queijo)";
                }

                // Estados dinâmicos de busca
                if (currentStepState && cellData.type !== 'start' && cellData.type !== 'goal') {
                    if (pathSet.has(cellKey)) {
                        cellEl.classList.add('cell-path');
                    } else if (currentNode && currentNode.x === r && currentNode.y === c) {
                        cellEl.classList.add('cell-current');
                        cellEl.innerHTML = '🐀';
                    } else if (frontierSet.has(cellKey)) {
                        cellEl.classList.add('cell-frontier');
                        const item = frontierCostMap.get(cellKey);
                        if (item) {
                            const badge = document.createElement('span');
                            badge.classList.add('cell-cost-badge');
                            if (item.f !== undefined && item.h !== undefined && item.f !== item.h) {
                                badge.textContent = `f:${item.f}`;
                            } else if (item.h !== undefined) {
                                badge.textContent = `h:${item.h}`;
                            } else if (item.g !== undefined) {
                                badge.textContent = `g:${item.g}`;
                            }
                            if (badge.textContent) cellEl.appendChild(badge);
                        }
                    } else if (visitedSet.has(cellKey)) {
                        cellEl.classList.add('cell-visited');
                    }
                }

                // Handler de clique para edição de mapa
                if (onCellClick) {
                    cellEl.addEventListener('click', () => onCellClick(r, c));
                }

                this.gridContainer.appendChild(cellEl);
            }
        }
    }

    /**
     * Renderiza os painéis laterais de estatísticas e a estrutura da Fronteira
     */
    renderInspector(currentStepState, algoType) {
        if (!currentStepState) {
            this.frontierContainer.innerHTML = '<div class="empty-state">Nenhum nó na fronteira. Inicie a busca.</div>';
            this.visitedContainer.innerHTML = '<span class="empty-state-sm">Nenhum nó visitado ainda.</span>';
            return;
        }

        // 1. Atualizar métricas do footer
        this.currentStepTag.innerHTML = `Passo: <strong>${currentStepState.stepNumber}</strong>`;
        this.nodesExpandedTag.innerHTML = `Nós Expandidos: <strong>${currentStepState.nodesExpandedCount}</strong>`;
        this.frontierSizeTag.innerHTML = `Tam. Fronteira: <strong>${currentStepState.frontier.length}</strong>`;
        
        let pathCostText = "--";
        if (currentStepState.currentNode) {
            pathCostText = `${currentStepState.currentNode.g}`;
        }
        if (currentStepState.isGoal && currentStepState.path.length > 0) {
            const lastNode = currentStepState.currentNode;
            pathCostText = `${lastNode ? lastNode.g : '--'} (Solução Encontrada!)`;
        }
        this.pathCostTag.innerHTML = `Custo do Caminho g(n): <strong>${pathCostText}</strong>`;

        // 2. Atualizar inspetor da Fronteira (Open List)
        this.renderFrontierStructure(currentStepState.frontier, algoType);

        // 3. Atualizar inspetor dos Visitados (Closed Set)
        this.renderVisitedSet(currentStepState.visited);

        // 4. Atualizar Log e Explicação Didática
        this.actionTitle.textContent = currentStepState.actionTitle;
        this.actionDescription.textContent = currentStepState.actionDescription;
        this.conceptText.textContent = currentStepState.conceptText;
    }

    /**
     * Renderiza a visualização da Fronteira conforme o algoritmo
     */
    renderFrontierStructure(frontierArray, algoType) {
        this.frontierContainer.innerHTML = '';

        if (algoType === 'bfs') {
            this.structTypeName.textContent = "Fila FIFO (First-In, First-Out)";
            this.structHeaderInfo.textContent = "Início da Fila (Sai Primeiro) ➔ [ ... ] ➔ Final da Fila (Entra por Último)";
        } else if (algoType === 'dfs') {
            this.structTypeName.textContent = "Pilha LIFO (Last-In, First-Out)";
            this.structHeaderInfo.textContent = "TOPO da Pilha (Desempilha Primeiro) ➔ Base da Pilha";
        } else if (algoType === 'ucs') {
            this.structTypeName.textContent = "Fila de Prioridade g(n)";
            this.structHeaderInfo.textContent = "Ordenado pelo Custo Acumulado g(n) Menor ➔ Maior";
        } else if (algoType === 'greedy') {
            this.structTypeName.textContent = "Fila de Prioridade h(n) [Heurística]";
            this.structHeaderInfo.textContent = "Ordenado pela Distância de Manhattan h(n) até o Queijo";
        } else if (algoType === 'astar') {
            this.structTypeName.textContent = "Fila de Prioridade f(n) = g(n) + h(n)";
            this.structHeaderInfo.textContent = "Ordenado por f(n) = Custo Real g(n) + Estimativa h(n)";
        }

        if (frontierArray.length === 0) {
            this.frontierContainer.innerHTML = '<div class="empty-state">Fronteira vazia!</div>';
            return;
        }

        // Para DFS, inverter exibição visual para o Topo ficar em destaque no início
        const displayArray = algoType === 'dfs' ? [...frontierArray].reverse() : frontierArray;

        displayArray.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.classList.add('struct-item');
            
            if (index === 0) {
                itemEl.classList.add('top-item');
            }

            let badgeText = `(${item.x}, ${item.y})`;
            if (algoType === 'ucs') {
                badgeText += ` g:${item.g}`;
            } else if (algoType === 'greedy') {
                badgeText += ` h:${item.h}`;
            } else if (algoType === 'astar') {
                badgeText += ` f:${item.f} (g:${item.g}, h:${item.h})`;
            }

            let label = "";
            if (index === 0) {
                label = algoType === 'dfs' ? " [TOPO]" : (algoType === 'bfs' ? " [PRÓXIMO]" : " [MELHOR]");
            }

            itemEl.innerHTML = `<span>${badgeText}${label}</span>`;
            this.frontierContainer.appendChild(itemEl);
        });
    }

    /**
     * Renderiza o conjunto de nós visitados em formato de chips
     */
    renderVisitedSet(visitedSet) {
        this.visitedContainer.innerHTML = '';
        if (!visitedSet || visitedSet.size === 0) {
            this.visitedContainer.innerHTML = '<span class="empty-state-sm">Nenhum nó visitado ainda.</span>';
            return;
        }

        visitedSet.forEach(key => {
            const chip = document.createElement('span');
            chip.classList.add('visited-chip');
            chip.textContent = `(${key})`;
            this.visitedContainer.appendChild(chip);
        });
    }
}
