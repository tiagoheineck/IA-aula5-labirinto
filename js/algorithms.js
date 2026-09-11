/**
 * ALGORITHMS.JS - Gerador Passo-a-Passo dos Algoritmos de Busca Não Informada
 * (BFS, DFS, UCS) para "Quem Mexeu no Meu Queijo?"
 */

class SearchAlgorithms {

    /**
     * Auxiliar para criar chave única de nó ("r,c")
     */
    static nodeKey(r, c) {
        return `${r},${c}`;
    }

    /**
     * Reconstrói o caminho final da Meta até o Início usando a cadeia de parent pointers
     */
    static reconstructPath(node) {
        const path = [];
        let curr = node;
        while (curr) {
            path.unshift({ x: curr.x, y: curr.y });
            curr = curr.parent;
        }
        return path;
    }

    /**
     * 1. BUSCA EM LARGURA (BFS - Breadth-First Search)
     * Utiliza Fila FIFO (First-In, First-Out)
     */
    static runBFS(mazeGrid) {
        const steps = [];
        const start = mazeGrid.start;
        const goal = mazeGrid.goal;

        // Fila FIFO de nós: [{ x, y, g: 0, parent: null }]
        const queue = [{ x: start.x, y: start.y, g: 0, parent: null }];
        const visited = new Set();
        visited.add(this.nodeKey(start.x, start.y));

        let stepNumber = 0;
        let nodesExpandedCount = 0;

        // Passo 0: Estado Inicial
        steps.push({
            stepNumber: 0,
            currentNode: null,
            frontier: queue.map(n => ({ ...n })),
            visited: new Set(visited),
            nodesExpandedCount: 0,
            actionTitle: "Início da Busca BFS",
            actionDescription: `Kip (Haw) está no Posto C (${start.x}, ${start.y}). Adicionou a posição inicial na Fila (FIFO).`,
            conceptText: "O BFS utiliza uma Fila FIFO. Os primeiros nós inseridos são os primeiros a serem expandidos, explorando o labirinto em camadas horizontais circulares.",
            isGoal: false,
            path: []
        });

        while (queue.length > 0) {
            stepNumber++;
            // Remove do início da Fila (FIFO)
            const current = queue.shift();
            nodesExpandedCount++;

            // Checagem se atingiu a meta (Posto N)
            if (current.x === goal.x && current.y === goal.y) {
                const finalPath = this.reconstructPath(current);
                steps.push({
                    stepNumber,
                    currentNode: current,
                    frontier: queue.map(n => ({ ...n })),
                    visited: new Set(visited),
                    nodesExpandedCount,
                    actionTitle: "🧀 META ENCONTRADA! (Posto N)",
                    actionDescription: `Kip encontrou o Queijo no Posto N (${goal.x}, ${goal.y})! O caminho mais curto em número de passos foi encontrado!`,
                    conceptText: "O BFS garante encontrar a solução com o MENOR NÚMERO DE PASSOS (arestas), pois explora todas as possibilidades de distância 1, depois 2, depois 3, etc.",
                    isGoal: true,
                    path: finalPath
                });
                break;
            }

            // Expansão dos vizinhos
            const neighbors = mazeGrid.getNeighbors(current.x, current.y);
            const addedNeighbors = [];

            for (const n of neighbors) {
                const key = this.nodeKey(n.x, n.y);
                if (!visited.has(key)) {
                    visited.add(key);
                    const neighborNode = {
                        x: n.x,
                        y: n.y,
                        g: current.g + n.cost,
                        parent: current
                    };
                    queue.push(neighborNode); // Insere no FINAL da Fila
                    addedNeighbors.push(`(${n.x}, ${n.y})`);
                }
            }

            steps.push({
                stepNumber,
                currentNode: current,
                frontier: queue.map(n => ({ ...n })),
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: `Expandindo nó (${current.x}, ${current.y})`,
                actionDescription: addedNeighbors.length > 0
                    ? `Expandiu a posição (${current.x}, ${current.y}) e enfileirou os vizinhos: ${addedNeighbors.join(', ')} no final da Fila.`
                    : `Expandiu (${current.x}, ${current.y}), mas todos os vizinhos já foram visitados ou são paredes (Beco sem saída).`,
                conceptText: "Note como os novos vizinhos vão para o FIM da fila. Eles só serão explorados após todos os nós da camada atual serem processados.",
                isGoal: false,
                path: this.reconstructPath(current)
            });
        }

        if (steps[steps.length - 1].isGoal === false) {
            steps.push({
                stepNumber: stepNumber + 1,
                currentNode: null,
                frontier: [],
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: "❌ Nenhum caminho encontrado",
                actionDescription: "A Fila esvaziou e Kip não conseguiu encontrar o Posto N. O labirinto está totalmente bloqueado!",
                conceptText: "Quando a Fronteira fica vazia sem alcançar o objetivo, o algoritmo prova que não existe solução no grafo.",
                isGoal: false,
                path: []
            });
        }

        return steps;
    }

    /**
     * 2. BUSCA EM PROFUNDIDADE (DFS - Depth-First Search)
     * Utiliza Pilha LIFO (Last-In, First-Out)
     */
    static runDFS(mazeGrid) {
        const steps = [];
        const start = mazeGrid.start;
        const goal = mazeGrid.goal;

        // Pilha LIFO: [{ x, y, g: 0, parent: null }]
        const stack = [{ x: start.x, y: start.y, g: 0, parent: null }];
        const visited = new Set();

        let stepNumber = 0;
        let nodesExpandedCount = 0;

        steps.push({
            stepNumber: 0,
            currentNode: null,
            frontier: stack.map(n => ({ ...n })),
            visited: new Set(visited),
            nodesExpandedCount: 0,
            actionTitle: "Início da Busca DFS",
            actionDescription: `Kip (Haw) está no Posto C (${start.x}, ${start.y}). Empilhou a posição inicial na Pilha (LIFO).`,
            conceptText: "O DFS utiliza uma Pilha LIFO. O último nó inserido é o primeiro a ser desempilhado, fazendo o agente explorar um ramo até o fundo antes de fazer Backtracking.",
            isGoal: false,
            path: []
        });

        while (stack.length > 0) {
            stepNumber++;
            // Remove do TOPO da Pilha (LIFO)
            const current = stack.pop();
            const key = this.nodeKey(current.x, current.y);

            if (visited.has(key)) {
                continue; // Evita ciclos se o nó já foi expandido por outro caminho
            }
            visited.add(key);
            nodesExpandedCount++;

            // Checagem se atingiu a meta (Posto N)
            if (current.x === goal.x && current.y === goal.y) {
                const finalPath = this.reconstructPath(current);
                steps.push({
                    stepNumber,
                    currentNode: current,
                    frontier: stack.map(n => ({ ...n })),
                    visited: new Set(visited),
                    nodesExpandedCount,
                    actionTitle: "🧀 META ENCONTRADA! (Posto N)",
                    actionDescription: `Kip encontrou o Queijo no Posto N (${goal.x}, ${goal.y}) explorando em profundidade!`,
                    conceptText: "O DFS NÃO garante encontrar o caminho mais curto! Ele simplesmente segue o primeiro ramo até o fim, podendo tomar rotas muito longas.",
                    isGoal: true,
                    path: finalPath
                });
                break;
            }

            // Expansão dos vizinhos
            const neighbors = mazeGrid.getNeighbors(current.x, current.y);
            const addedNeighbors = [];

            for (const n of neighbors) {
                const nKey = this.nodeKey(n.x, n.y);
                if (!visited.has(nKey)) {
                    const neighborNode = {
                        x: n.x,
                        y: n.y,
                        g: current.g + n.cost,
                        parent: current
                    };
                    stack.push(neighborNode); // Empilha no TOPO
                    addedNeighbors.push(`(${n.x}, ${n.y})`);
                }
            }

            steps.push({
                stepNumber,
                currentNode: current,
                frontier: stack.map(n => ({ ...n })),
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: `Desempilhando e expandindo (${current.x}, ${current.y})`,
                actionDescription: addedNeighbors.length > 0
                    ? `Desempilhou o nó do topo (${current.x}, ${current.y}) e empilhou no topo: ${addedNeighbors.join(', ')}.`
                    : `Desempilhou (${current.x}, ${current.y}). Beco sem saída atingido! Kip fará Backtracking (voltará na pilha).`,
                conceptText: "No DFS, quando um nó é desempilhado sem vizinhos não visitados, ocorre o Backtracking automático: o algoritmo retoma o nó anterior do topo da pilha.",
                isGoal: false,
                path: this.reconstructPath(current)
            });
        }

        if (steps[steps.length - 1].isGoal === false) {
            steps.push({
                stepNumber: stepNumber + 1,
                currentNode: null,
                frontier: [],
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: "❌ Nenhum caminho encontrado",
                actionDescription: "A Pilha esvaziou e o Posto N não foi alcançado.",
                conceptText: "A exploração em profundidade terminou sem encontrar a meta.",
                isGoal: false,
                path: []
            });
        }

        return steps;
    }

    /**
     * 3. BUSCA DE CUSTO UNIFORME (UCS - Uniform Cost Search / Dijkstra)
     * Utiliza Fila de Prioridade ordenada por g(n) (Custo acumulado do caminho)
     */
    static runUCS(mazeGrid) {
        const steps = [];
        const start = mazeGrid.start;
        const goal = mazeGrid.goal;

        // Fila de Prioridade mantida ordenada por g(n) crescente
        let priorityQueue = [{ x: start.x, y: start.y, g: 0, parent: null }];
        const visited = new Set();
        
        // Mapa de custos mínimos conhecidos para cada nó: "r,c" => g
        const gCosts = new Map();
        gCosts.set(this.nodeKey(start.x, start.y), 0);

        let stepNumber = 0;
        let nodesExpandedCount = 0;

        steps.push({
            stepNumber: 0,
            currentNode: null,
            frontier: priorityQueue.map(n => ({ ...n })),
            visited: new Set(visited),
            nodesExpandedCount: 0,
            actionTitle: "Início da Busca UCS (Custo Uniforme)",
            actionDescription: `Kip (Haw) está no Posto C (${start.x}, ${start.y}) com custo acumulado g(n) = 0.`,
            conceptText: "O UCS expande sempre o nó da Fronteira que possui o MENOR CUSTO ACUMULADO g(n). Garante encontrar o caminho de menor custo total!",
            isGoal: false,
            path: []
        });

        while (priorityQueue.length > 0) {
            stepNumber++;
            
            // Ordena por g(n) e remove o de menor custo (Menor g)
            priorityQueue.sort((a, b) => a.g - b.g);
            const current = priorityQueue.shift();
            const key = this.nodeKey(current.x, current.y);

            if (visited.has(key)) {
                continue;
            }
            visited.add(key);
            nodesExpandedCount++;

            // Checagem se atingiu a meta ao EXPANDIR (Regra do UCS)
            if (current.x === goal.x && current.y === goal.y) {
                const finalPath = this.reconstructPath(current);
                steps.push({
                    stepNumber,
                    currentNode: current,
                    frontier: priorityQueue.map(n => ({ ...n })),
                    visited: new Set(visited),
                    nodesExpandedCount,
                    actionTitle: "🧀 META ENCONTRADA! (Posto N)",
                    actionDescription: `Kip alcançou o Posto N (${goal.x}, ${goal.y}) com CUSTO TOTAL MÍNIMO g(n) = ${current.g}!`,
                    conceptText: `O UCS garante a otimalidade de custo! O caminho encontrado tem custo mínimo total (${current.g}), contornando corredores de terreno difícil.`,
                    isGoal: true,
                    path: finalPath
                });
                break;
            }

            // Expansão dos vizinhos
            const neighbors = mazeGrid.getNeighbors(current.x, current.y);
            const addedNeighbors = [];

            for (const n of neighbors) {
                const nKey = this.nodeKey(n.x, n.y);
                const tentativeG = current.g + n.cost;

                if (!visited.has(nKey)) {
                    const existingG = gCosts.get(nKey);
                    if (existingG === undefined || tentativeG < existingG) {
                        gCosts.set(nKey, tentativeG);
                        const neighborNode = {
                            x: n.x,
                            y: n.y,
                            g: tentativeG,
                            parent: current
                        };

                        // Se já existia na fronteira com custo maior, substitui
                        priorityQueue = priorityQueue.filter(p => this.nodeKey(p.x, p.y) !== nKey);
                        priorityQueue.push(neighborNode);
                        addedNeighbors.push(`(${n.x}, ${n.y}) [g=${tentativeG}]`);
                    }
                }
            }

            // Reordena a fila de prioridade para exibição didática
            priorityQueue.sort((a, b) => a.g - b.g);

            steps.push({
                stepNumber,
                currentNode: current,
                frontier: priorityQueue.map(n => ({ ...n })),
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: `Expandindo nó de menor custo (${current.x}, ${current.y}) com g = ${current.g}`,
                actionDescription: addedNeighbors.length > 0
                    ? `Expandiu a posição (${current.x}, ${current.y}) [g=${current.g}]. Inseriu vizinhos na Fila de Prioridade: ${addedNeighbors.join(', ')}.`
                    : `Expandiu (${current.x}, ${current.y}) [g=${current.g}]. Nenhum vizinho com custo menor a ser inserido.`,
                conceptText: "Note como os nós da Fronteira estão sempre ordenados pelo custo g(n). O nó de topo é sempre aquele mais fácil/barato de alcançar.",
                isGoal: false,
                path: this.reconstructPath(current)
            });
        }

        if (steps[steps.length - 1].isGoal === false) {
            steps.push({
                stepNumber: stepNumber + 1,
                currentNode: null,
                frontier: [],
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: "❌ Nenhum caminho encontrado",
                actionDescription: "A Fila de Prioridade esvaziou sem alcançar a meta.",
                conceptText: "Todas as rotas possíveis foram exploradas.",
                isGoal: false,
                path: []
            });
        }

        return steps;
    }

    /**
     * Função Heurística: Distância de Manhattan (Grade 4 Direções)
     * h(n) = |x - goal.x| + |y - goal.y|
     */
    static heuristic(x, y, goalX, goalY) {
        return Math.abs(x - goalX) + Math.abs(y - goalY);
    }

    /**
     * 4. BUSCA GULOSA (Greedy Best-First Search)
     * Utiliza Fila de Prioridade ordenada apenas por h(n) (Estimativa Heurística)
     */
    static runGreedy(mazeGrid) {
        const steps = [];
        const start = mazeGrid.start;
        const goal = mazeGrid.goal;

        const startH = this.heuristic(start.x, start.y, goal.x, goal.y);
        let priorityQueue = [{
            x: start.x,
            y: start.y,
            g: 0,
            h: startH,
            f: startH,
            parent: null
        }];
        const visited = new Set();

        let stepNumber = 0;
        let nodesExpandedCount = 0;

        steps.push({
            stepNumber: 0,
            currentNode: null,
            frontier: priorityQueue.map(n => ({ ...n })),
            visited: new Set(visited),
            nodesExpandedCount: 0,
            actionTitle: "Início da Busca Gulosa (Greedy Best-First)",
            actionDescription: `Kip (Haw) está no Posto C (${start.x}, ${start.y}) com estimativa heurística h(n) = ${startH}.`,
            conceptText: "A Busca Gulosa escolhe sempre o nó da Fronteira que parece estar mais próximo da Meta (menor h(n)). É muito rápida, porém gananciosa: ignora o custo g(n) do caminho percorrido!",
            isGoal: false,
            path: []
        });

        while (priorityQueue.length > 0) {
            stepNumber++;

            // Ordena por h(n) crescente. Em caso de empate, menor g(n)
            priorityQueue.sort((a, b) => a.h === b.h ? a.g - b.g : a.h - b.h);
            const current = priorityQueue.shift();
            const key = this.nodeKey(current.x, current.y);

            if (visited.has(key)) {
                continue;
            }
            visited.add(key);
            nodesExpandedCount++;

            // Checagem de meta
            if (current.x === goal.x && current.y === goal.y) {
                const finalPath = this.reconstructPath(current);
                steps.push({
                    stepNumber,
                    currentNode: current,
                    frontier: priorityQueue.map(n => ({ ...n })),
                    visited: new Set(visited),
                    nodesExpandedCount,
                    actionTitle: "🧀 META ENCONTRADA! (Posto N)",
                    actionDescription: `Kip alcançou o Posto N (${goal.x}, ${goal.y}) guiado pela heurística h(n)! Custo acumulado g(n) = ${current.g}.`,
                    conceptText: "A Busca Gulosa encontrou a meta guiando-se pela distância em linha reta (Manhattan). Note que ela pode ter passado por caminhos difíceis sem perceber!",
                    isGoal: true,
                    path: finalPath
                });
                break;
            }

            // Expansão dos vizinhos
            const neighbors = mazeGrid.getNeighbors(current.x, current.y);
            const addedNeighbors = [];

            for (const n of neighbors) {
                const nKey = this.nodeKey(n.x, n.y);
                if (!visited.has(nKey)) {
                    const hCost = this.heuristic(n.x, n.y, goal.x, goal.y);
                    const gCost = current.g + n.cost;
                    const neighborNode = {
                        x: n.x,
                        y: n.y,
                        g: gCost,
                        h: hCost,
                        f: hCost,
                        parent: current
                    };

                    // Insere na fila de prioridade
                    priorityQueue.push(neighborNode);
                    addedNeighbors.push(`(${n.x}, ${n.y}) [h=${hCost}]`);
                }
            }

            // Reordena
            priorityQueue.sort((a, b) => a.h === b.h ? a.g - b.g : a.h - b.h);

            steps.push({
                stepNumber,
                currentNode: current,
                frontier: priorityQueue.map(n => ({ ...n })),
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: `Expandindo nó com menor h(n) = ${current.h} em (${current.x}, ${current.y})`,
                actionDescription: addedNeighbors.length > 0
                    ? `Expandiu (${current.x}, ${current.y}) [h=${current.h}]. Inseriu vizinhos na Fila de Prioridade por h(n): ${addedNeighbors.join(', ')}.`
                    : `Expandiu (${current.x}, ${current.y}) [h=${current.h}]. Beco sem saída ou vizinhos já visitados.`,
                conceptText: "Note como a Busca Gulosa se atrai pelas posições com MENOR distância de Manhattan h(n) até o queijo, sem considerar o custo das rotas.",
                isGoal: false,
                path: this.reconstructPath(current)
            });
        }

        if (steps[steps.length - 1].isGoal === false) {
            steps.push({
                stepNumber: stepNumber + 1,
                currentNode: null,
                frontier: [],
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: "❌ Nenhum caminho encontrado",
                actionDescription: "A Fila de Prioridade esvaziou sem alcançar o Posto N.",
                conceptText: "A busca heurística não encontrou caminhos válidos até a meta.",
                isGoal: false,
                path: []
            });
        }

        return steps;
    }

    /**
     * 5. BUSCA A* (A-Star Search)
     * Utiliza Fila de Prioridade ordenada por f(n) = g(n) + h(n)
     */
    static runAStar(mazeGrid) {
        const steps = [];
        const start = mazeGrid.start;
        const goal = mazeGrid.goal;

        const startH = this.heuristic(start.x, start.y, goal.x, goal.y);
        let priorityQueue = [{
            x: start.x,
            y: start.y,
            g: 0,
            h: startH,
            f: startH,
            parent: null
        }];
        const visited = new Set();

        const gCosts = new Map();
        gCosts.set(this.nodeKey(start.x, start.y), 0);

        let stepNumber = 0;
        let nodesExpandedCount = 0;

        steps.push({
            stepNumber: 0,
            currentNode: null,
            frontier: priorityQueue.map(n => ({ ...n })),
            visited: new Set(visited),
            nodesExpandedCount: 0,
            actionTitle: "Início da Busca A* (Estrela)",
            actionDescription: `Kip (Haw) está no Posto C (${start.x}, ${start.y}) com g=0, h=${startH} ➔ f(n) = ${startH}.`,
            conceptText: "O A* combina o custo real acumulado g(n) (UCS) com a estimativa heurística h(n) (Gulosa): f(n) = g(n) + h(n). É o algoritmo ideal: EFICIENTE e ÓTIMO!",
            isGoal: false,
            path: []
        });

        while (priorityQueue.length > 0) {
            stepNumber++;

            // Ordena por f(n) crescente. Desempate por menor h(n)
            priorityQueue.sort((a, b) => a.f === b.f ? a.h - b.h : a.f - b.f);
            const current = priorityQueue.shift();
            const key = this.nodeKey(current.x, current.y);

            if (visited.has(key)) {
                continue;
            }
            visited.add(key);
            nodesExpandedCount++;

            // Checagem de meta ao expandir
            if (current.x === goal.x && current.y === goal.y) {
                const finalPath = this.reconstructPath(current);
                steps.push({
                    stepNumber,
                    currentNode: current,
                    frontier: priorityQueue.map(n => ({ ...n })),
                    visited: new Set(visited),
                    nodesExpandedCount,
                    actionTitle: "🧀 META ENCONTRADA! (Posto N)",
                    actionDescription: `Kip alcançou o Posto N com CUSTO ÓTIMO g(n) = ${current.g} e f(n) = ${current.f}!`,
                    conceptText: `O A* garante encontrar o caminho com menor custo total (${current.g}), expandindo menos nós que o UCS graças ao direcionamento da heurística h(n)!`,
                    isGoal: true,
                    path: finalPath
                });
                break;
            }

            // Expansão dos vizinhos
            const neighbors = mazeGrid.getNeighbors(current.x, current.y);
            const addedNeighbors = [];

            for (const n of neighbors) {
                const nKey = this.nodeKey(n.x, n.y);
                const tentativeG = current.g + n.cost;
                const hCost = this.heuristic(n.x, n.y, goal.x, goal.y);
                const fCost = tentativeG + hCost;

                if (!visited.has(nKey)) {
                    const existingG = gCosts.get(nKey);
                    if (existingG === undefined || tentativeG < existingG) {
                        gCosts.set(nKey, tentativeG);
                        const neighborNode = {
                            x: n.x,
                            y: n.y,
                            g: tentativeG,
                            h: hCost,
                            f: fCost,
                            parent: current
                        };

                        // Se já existia na fronteira com custo g maior, substitui
                        priorityQueue = priorityQueue.filter(p => this.nodeKey(p.x, p.y) !== nKey);
                        priorityQueue.push(neighborNode);
                        addedNeighbors.push(`(${n.x}, ${n.y}) [f=${fCost} (g=${tentativeG}, h=${hCost})]`);
                    }
                }
            }

            // Reordena por f(n)
            priorityQueue.sort((a, b) => a.f === b.f ? a.h - b.h : a.f - b.f);

            steps.push({
                stepNumber,
                currentNode: current,
                frontier: priorityQueue.map(n => ({ ...n })),
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: `Expandindo nó de menor f(n) = ${current.f} (g=${current.g}, h=${current.h}) em (${current.x}, ${current.y})`,
                actionDescription: addedNeighbors.length > 0
                    ? `Expandiu (${current.x}, ${current.y}) [f=${current.f}]. Inseriu vizinhos na Fila de Prioridade ordenados por f=g+h: ${addedNeighbors.join(', ')}.`
                    : `Expandiu (${current.x}, ${current.y}) [f=${current.f}]. Nenhum vizinho com f(n) melhor inserido.`,
                conceptText: "Veja como o A* equilibra o custo percorrido g(n) e a estimativa h(n). Ele evita explorar longe do objetivo sem ignorar os custos dos terrenos pesados.",
                isGoal: false,
                path: this.reconstructPath(current)
            });
        }

        if (steps[steps.length - 1].isGoal === false) {
            steps.push({
                stepNumber: stepNumber + 1,
                currentNode: null,
                frontier: [],
                visited: new Set(visited),
                nodesExpandedCount,
                actionTitle: "❌ Nenhum caminho encontrado",
                actionDescription: "A Fila de Prioridade esvaziou sem alcançar a meta.",
                conceptText: "Todas as alternativas de menor f(n) foram exploradas sem sucesso.",
                isGoal: false,
                path: []
            });
        }

        return steps;
    }
}
