/**
 * GRID.JS - Modelo e Gerenciador de Grafo/Grade para "Quem Mexeu no Meu Queijo?"
 */

class MazeGrid {
    constructor(rows = 10, cols = 15) {
        this.rows = rows;
        this.cols = cols;
        this.start = { x: 1, y: 1 };
        this.goal = { x: 8, y: 13 };
        this.grid = []; // Matrix de células { x, y, type, cost }
        this.initGrid();
    }

    initGrid() {
        this.grid = [];
        for (let r = 0; r < this.rows; r++) {
            const row = [];
            for (let c = 0; c < this.cols; c++) {
                row.push({
                    x: r,
                    y: c,
                    type: 'empty',
                    cost: 1
                });
            }
            this.grid.push(row);
        }
    }

    setCellType(r, c, type, cost = 1) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
        
        // Se for definir início ou meta, limpar posições anteriores do mesmo tipo
        if (type === 'start') {
            this.start = { x: r, y: c };
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    if (this.grid[i][j].type === 'start') {
                        this.grid[i][j].type = 'empty';
                        this.grid[i][j].cost = 1;
                    }
                }
            }
        } else if (type === 'goal') {
            this.goal = { x: r, y: c };
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    if (this.grid[i][j].type === 'goal') {
                        this.grid[i][j].type = 'empty';
                        this.grid[i][j].cost = 1;
                    }
                }
            }
        }

        this.grid[r][c].type = type;
        this.grid[r][c].cost = (type === 'weight') ? 5 : (type === 'wall' ? Infinity : cost);
    }

    getCell(r, c) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
        return this.grid[r][c];
    }

    /**
     * Retorna os vizinhos válidos em ordem determinística:
     * Cima, Direita, Baixo, Esquerda (Up, Right, Down, Left)
     */
    getNeighbors(r, c) {
        const neighbors = [];
        const directions = [
            { dr: -1, dc: 0, name: 'Cima' },     // Up
            { dr: 0, dc: 1, name: 'Direita' },  // Right
            { dr: 1, dc: 0, name: 'Baixo' },    // Down
            { dr: 0, dc: -1, name: 'Esquerda' } // Left
        ];

        for (const d of directions) {
            const nr = r + d.dr;
            const nc = c + d.dc;
            const cell = this.getCell(nr, nc);

            if (cell && cell.type !== 'wall') {
                neighbors.push({
                    x: nr,
                    y: nc,
                    cost: cell.cost,
                    dirName: d.name
                });
            }
        }
        return neighbors;
    }

    /**
     * Carrega um Preset predefinido
     */
    loadPreset(presetName) {
        this.initGrid();
        
        switch (presetName) {
            case 'classic':
                this.loadClassicBookPreset();
                break;
            case 'terrain':
                this.loadTerrainPreset();
                break;
            case 'dfstrap':
                this.loadDfsTrapPreset();
                break;
            case 'greedytrap':
                this.loadGreedyTrapPreset();
                break;
            case 'custom':
            default:
                this.loadDefaultBorderPreset();
                break;
        }
    }

    loadDefaultBorderPreset() {
        // Paredes externas
        for (let r = 0; r < this.rows; r++) {
            this.setCellType(r, 0, 'wall');
            this.setCellType(r, this.cols - 1, 'wall');
        }
        for (let c = 0; c < this.cols; c++) {
            this.setCellType(0, c, 'wall');
            this.setCellType(this.rows - 1, c, 'wall');
        }
        this.setCellType(1, 1, 'start');
        this.setCellType(this.rows - 2, this.cols - 2, 'goal');
    }

    loadClassicBookPreset() {
        this.loadDefaultBorderPreset();
        this.setCellType(1, 1, 'start');
        this.setCellType(8, 13, 'goal');

        // Paredes internas representando corredores do livro
        const walls = [
            // Bloco Posto C (Início)
            [1, 3], [2, 3], [3, 3], [4, 3],
            // Divisores de corredores centrais
            [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [2, 10], [2, 11],
            [4, 5], [5, 5], [6, 5], [7, 5],
            [4, 7], [4, 8], [4, 9], [4, 10], [4, 11],
            [6, 7], [6, 8], [6, 9], [6, 10], [6, 11], [6, 12],
            [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [8, 9]
        ];

        for (const [r, c] of walls) {
            this.setCellType(r, c, 'wall');
        }

        // Adiciona algumas áreas de escuridão/terreno pesado (cost = 5)
        const weights = [
            [1, 6], [1, 7], [1, 8], [7, 6], [7, 7]
        ];
        for (const [r, c] of weights) {
            this.setCellType(r, c, 'weight');
        }
    }

    loadTerrainPreset() {
        // Mapa especialmente desenhado para diferenciar BFS e UCS
        // Início em (5, 1), Meta em (5, 9)
        // Caminho Superior: 5 passos retor, mas com CUSTO 5 (total cost = 25)
        // Caminho Inferior: 9 passos fazendo curva, com CUSTO 1 (total cost = 9)
        this.loadDefaultBorderPreset();
        this.setCellType(5, 1, 'start');
        this.setCellType(5, 9, 'goal');

        // Paredes bloqueando o meio
        const walls = [
            [4, 3], [4, 4], [4, 5], [4, 6], [4, 7],
            [6, 3], [6, 4], [6, 5], [6, 6], [6, 7],
            [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9],
            [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7], [8, 8], [8, 9]
        ];
        for (const [r, c] of walls) {
            this.setCellType(r, c, 'wall');
        }

        // Caminho reto superior tem Terreno Difícil (Custo 5)
        for (let c = 2; c <= 8; c++) {
            this.setCellType(3, c, 'weight');
        }
    }

    loadDfsTrapPreset() {
        // Armadilha para DFS
        // Início (5, 2), Meta (6, 2)
        // A direção de exploração testa CIMA primeiro.
        // O caminho para CIMA abre para um labirinto gigante sem saída (Armadilha).
        // O caminho para BAIXO está livre a apenas 1 passo da Meta!
        this.loadDefaultBorderPreset();
        this.setCellType(5, 2, 'start');
        this.setCellType(6, 2, 'goal');

        // Paredes formando uma armadilha profunda no topo
        const walls = [
            [4, 3], [3, 3], [2, 3], [1, 3],
            [4, 5], [3, 5], [2, 5], [1, 5],
            [4, 7], [3, 7], [2, 7], [1, 7],
            [4, 9], [3, 9], [2, 9], [1, 9],
            [4, 11], [3, 11], [2, 11], [1, 11],
            [5, 4], [6, 4], [7, 4], [8, 4],
            [5, 6], [6, 6], [7, 6], [8, 6],
            [5, 8], [6, 8], [7, 8], [8, 8]
        ];

        for (const [r, c] of walls) {
            this.setCellType(r, c, 'wall');
        }
    }

    loadGreedyTrapPreset() {
        // Armadilha para Busca Gulosa (Greedy Trap: Gulosa vs A*)
        // Início (4, 1), Meta (4, 13)
        // Caminho Reto (Linha 4): Possui h(n) muito baixo em direção à meta, mas está forrado de Terrenos de Custo 5!
        // Caminho Superior (Linha 1): Faz uma curva ao redor com CUSTO 1.
        // A Busca Gulosa cai no caminho direto com custo alto, enquanto A* calcula f=g+h e escolhe o caminho ótimo.
        this.loadDefaultBorderPreset();
        this.setCellType(4, 1, 'start');
        this.setCellType(4, 13, 'goal');

        // Paredes formando corredores
        const walls = [
            [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [2, 10], [2, 11],
            [6, 3], [6, 4], [6, 5], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [6, 11],
        ];

        for (const [r, c] of walls) {
            this.setCellType(r, c, 'wall');
        }

        // Terreno Pesado (Custo 5) em linha reta para atrair a busca Gulosa
        for (let c = 2; c <= 12; c++) {
            this.setCellType(4, c, 'weight');
        }
    }
}
