/**
 * APP.JS - Controladora Principal do Aplicativo "Quem Mexeu no Meu Queijo?"
 */

document.addEventListener('DOMContentLoaded', () => {
    // Instâncias do Modelo e Visualizador
    const mazeGrid = new MazeGrid(10, 15);
    const inspector = new VisualInspector();

    // Estado da Aplicação
    let currentAlgo = 'bfs';          // 'bfs', 'dfs', 'ucs'
    let currentPreset = 'classic';    // 'classic', 'terrain', 'dfstrap', 'custom'
    let currentTool = 'wall';         // 'wall', 'weight', 'start', 'goal', 'clear'
    let isPlaying = false;
    let timerId = null;
    let speed = 1.0;
    
    let stepsHistory = [];
    let currentStepIndex = 0;

    // Referências dos Elementos de Interface
    const btnAlgos = document.querySelectorAll('.btn-algo');
    const presetSelect = document.getElementById('presetSelect');
    const btnTools = document.querySelectorAll('.btn-tool');
    const btnPlayPause = document.getElementById('btnPlayPause');
    const lblPlayPause = document.getElementById('lblPlayPause');
    const btnStepForward = document.getElementById('btnStepForward');
    const btnStepBack = document.getElementById('btnStepBack');
    const btnReset = document.getElementById('btnReset');
    const speedSlider = document.getElementById('speedSlider');
    const speedVal = document.getElementById('speedVal');

    /**
     * Inicializa a aplicação
     */
    function init() {
        mazeGrid.loadPreset(currentPreset);
        recalculateAlgorithmSteps();
        updateUI();
        setupEventListeners();
    }

    /**
     * Recalcula a sequência de passos executada pelo algoritmo selecionado
     */
    function recalculateAlgorithmSteps() {
        stopAutoPlay();
        if (currentAlgo === 'bfs') {
            stepsHistory = SearchAlgorithms.runBFS(mazeGrid);
        } else if (currentAlgo === 'dfs') {
            stepsHistory = SearchAlgorithms.runDFS(mazeGrid);
        } else if (currentAlgo === 'ucs') {
            stepsHistory = SearchAlgorithms.runUCS(mazeGrid);
        } else if (currentAlgo === 'greedy') {
            stepsHistory = SearchAlgorithms.runGreedy(mazeGrid);
        } else if (currentAlgo === 'astar') {
            stepsHistory = SearchAlgorithms.runAStar(mazeGrid);
        }
        currentStepIndex = 0;
    }

    /**
     * Atualiza a renderização de toda a interface
     */
    function updateUI() {
        const currentStepState = stepsHistory[currentStepIndex] || null;
        inspector.renderGrid(mazeGrid, currentStepState, handleCellClick);
        inspector.renderInspector(currentStepState, currentAlgo);

        // Atualizar estado dos botões de navegação
        btnStepBack.disabled = (currentStepIndex === 0);
        btnStepForward.disabled = (currentStepIndex >= stepsHistory.length - 1);
    }

    /**
     * Handler de clique na célula da grade (Modo Edição)
     */
    function handleCellClick(row, col) {
        // Interromper simulação ao editar
        stopAutoPlay();

        const cell = mazeGrid.getCell(row, col);
        if (!cell) return;

        if (currentTool === 'wall') {
            const newType = (cell.type === 'wall') ? 'empty' : 'wall';
            mazeGrid.setCellType(row, col, newType);
        } else if (currentTool === 'weight') {
            const newType = (cell.type === 'weight') ? 'empty' : 'weight';
            mazeGrid.setCellType(row, col, newType);
        } else if (currentTool === 'start') {
            mazeGrid.setCellType(row, col, 'start');
        } else if (currentTool === 'goal') {
            mazeGrid.setCellType(row, col, 'goal');
        } else if (currentTool === 'clear') {
            mazeGrid.setCellType(row, col, 'empty');
        }

        recalculateAlgorithmSteps();
        updateUI();
    }

    /**
     * Avançar 1 passo na animação
     */
    function stepForward() {
        if (currentStepIndex < stepsHistory.length - 1) {
            currentStepIndex++;
            updateUI();
        } else {
            stopAutoPlay();
        }
    }

    /**
     * Recuar 1 passo na animação
     */
    function stepBack() {
        if (currentStepIndex > 0) {
            currentStepIndex--;
            updateUI();
        }
    }

    /**
     * Iniciar / Pausar reprodução automática
     */
    function togglePlayPause() {
        if (isPlaying) {
            stopAutoPlay();
        } else {
            if (currentStepIndex >= stepsHistory.length - 1) {
                currentStepIndex = 0;
            }
            startAutoPlay();
        }
    }

    function startAutoPlay() {
        isPlaying = true;
        btnPlayPause.classList.remove('primary');
        btnPlayPause.classList.add('danger');
        lblPlayPause.textContent = 'Pausar';
        btnPlayPause.querySelector('i').className = 'fa-solid fa-pause';

        const delay = Math.max(100, 600 / speed);
        timerId = setInterval(() => {
            stepForward();
        }, delay);
    }

    function stopAutoPlay() {
        isPlaying = false;
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        btnPlayPause.classList.remove('danger');
        btnPlayPause.classList.add('primary');
        lblPlayPause.textContent = 'Iniciar';
        btnPlayPause.querySelector('i').className = 'fa-solid fa-play';
    }

    /**
     * Reiniciar a simulação para o passo 0
     */
    function resetSimulation() {
        stopAutoPlay();
        currentStepIndex = 0;
        inspector.rotateQuote();
        updateUI();
    }

    /**
     * Configura todos os ouvintes de eventos da página
     */
    function setupEventListeners() {
        // Seleção de Algoritmo
        btnAlgos.forEach(btn => {
            btn.addEventListener('click', (e) => {
                btnAlgos.forEach(b => b.classList.remove('active'));
                const targetBtn = e.currentTarget;
                targetBtn.classList.add('active');
                
                currentAlgo = targetBtn.dataset.algo;
                recalculateAlgorithmSteps();
                inspector.rotateQuote();
                updateUI();
            });
        });

        // Seleção de Preset
        presetSelect.addEventListener('change', (e) => {
            currentPreset = e.target.value;
            mazeGrid.loadPreset(currentPreset);
            recalculateAlgorithmSteps();
            inspector.rotateQuote();
            updateUI();
        });

        // Ferramentas de Edição
        btnTools.forEach(btn => {
            btn.addEventListener('click', (e) => {
                btnTools.forEach(b => b.classList.remove('active'));
                const targetBtn = e.currentTarget;
                targetBtn.classList.add('active');
                currentTool = targetBtn.dataset.tool;
            });
        });

        // Botões de Ação da Simulação
        btnPlayPause.addEventListener('click', togglePlayPause);
        btnStepForward.addEventListener('click', () => {
            stopAutoPlay();
            stepForward();
        });
        btnStepBack.addEventListener('click', () => {
            stopAutoPlay();
            stepBack();
        });
        btnReset.addEventListener('click', resetSimulation);

        // Slider de Velocidade
        speedSlider.addEventListener('input', (e) => {
            speed = parseFloat(e.target.value);
            speedVal.textContent = `${speed.toFixed(1)}x`;
            if (isPlaying) {
                stopAutoPlay();
                startAutoPlay();
            }
        });

        // Atalhos de Teclado Didáticos
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                togglePlayPause();
            } else if (e.code === 'ArrowRight') {
                e.preventDefault();
                stopAutoPlay();
                stepForward();
            } else if (e.code === 'ArrowLeft') {
                e.preventDefault();
                stopAutoPlay();
                stepBack();
            } else if (e.code === 'KeyR') {
                e.preventDefault();
                resetSimulation();
            }
        });
    }

    // Iniciar a aplicação
    init();
});
