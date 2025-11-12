import { useState, useEffect } from 'react';
import Scoreboard from './Scoreboard';

export default function Ahorcado({ palabra = null }) {
    // Nombre del jugador y scoreboard (persistidos en localStorage)
    const [userName, setUserName] = useState('');
    const [editingName, setEditingName] = useState(true);
    const [scoreboard, setScoreboard] = useState([]);
    const [letrasAdivinadas, setLetrasAdivinadas] = useState([]);
    const [intentosFallidos, setIntentosFallidos] = useState(0);
    const [juegoTerminado, setJuegoTerminado] = useState(false);
    const [gano, setGano] = useState(false);
    const [usedFullGuess, setUsedFullGuess] = useState(false);
    const [palabrasList, setPalabrasList] = useState([]);
    const [palabraActual, setPalabraActual] = useState(palabra || 'javascript');
    const maxIntentos = 6;

    // Normalizar cadenas para comparar sin acentos ni mayúsculas
    const normalize = (s) =>
        String(s || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .replace(/[^a-zñ]/g, '');

    // Calcular la palabra con letras ocultas
    const palabraProcesada = palabraActual
        .split('')
        .map((letra) => {
            const letraNorm = normalize(letra);
            return letrasAdivinadas.includes(letraNorm) ? letra : '_';
        })
        .join(' ');

    // Verificar si ganó
    useEffect(() => {
        const palabraNorm = normalize(palabraActual);
        const todasLetrasAdivinadas = palabraNorm
            .split('')
            .every((letra) => letrasAdivinadas.includes(letra));

        if (todasLetrasAdivinadas && letrasAdivinadas.length > 0) {
            setGano(true);
            setJuegoTerminado(true);
            // actualizar scoreboard cuando gana
            actualizarScoreboardAlGanar();
        }
    }, [letrasAdivinadas, palabraActual]);

    // Cargar lista de palabras desde el archivo JSON al montar
    useEffect(() => {
        async function cargarPalabras() {
            try {
                // ruta relativa desde src: '/src/palabras.json' cuando se sirva con Vite/CRA
                const res = await fetch('/src/palabras.json');
                if (!res.ok) return;
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    setPalabrasList(data.map((p) => String(p).trim()).filter(Boolean));
                    // Si no se pasó prop 'palabra', elegir una aleatoria inicial
                    if (!palabra) {
                        const idx = Math.floor(Math.random() * data.length);
                        setPalabraActual(String(data[idx]).trim());
                    }
                }
            } catch (e) {
                console.error('No se pudieron cargar las palabras', e);
            }
        }

        cargarPalabras();
    }, [palabra]);

    // Verificar si perdió
    useEffect(() => {
        if (intentosFallidos >= maxIntentos) {
            setJuegoTerminado(true);
            alert(`¡Perdiste! La palabra era: ${palabraActual.toUpperCase()}`);
        }
    }, [intentosFallidos, palabraActual]);

    const handleAdivinar = () => {
        const letra = prompt('Ingresa una letra:');

        if (!letra) return;

        const letraLower = letra.toLowerCase().trim();

        // Validar que sea una sola letra (permitir ñ y letras con acento, que serán normalizadas)
        if (letraLower.length !== 1 || !/[a-zñáéíóúü]/i.test(letraLower)) {
            alert('Por favor ingresa una única letra válida');
            return;
        }

        const letraNorm = normalize(letraLower);

        // Validar que no se haya adivinado antes
        if (letrasAdivinadas.includes(letraNorm)) {
            alert('Ya adivinaste esta letra');
            return;
        }

        // Agregar la letra (normalizada) a las adivinadas usando actualización funcional
        setLetrasAdivinadas((prev) => [...prev, letraNorm]);

        // Verificar si la letra está en la palabra actual (normalizada)
        const palabraNorm = normalize(palabraActual);
        if (!palabraNorm.includes(letraNorm)) {
            setIntentosFallidos((prev) => prev + 1);
        }
    };

    const handleFullWordGuess = () => {
        if (usedFullGuess) {
            alert('Ya usaste tu intento de adivinar la palabra completa en esta partida.');
            return;
        }

        const intento = prompt('Ingresa la palabra completa:');
        if (!intento) return;

    const intentoClean = intento.toLowerCase().trim();
    const intentoNorm = normalize(intentoClean);
    const palabraNorm = normalize(palabraActual);

        setUsedFullGuess(true);

        if (intentoNorm === palabraNorm) {
            // Gana inmediatamente
            setGano(true);
            setJuegoTerminado(true);
            actualizarScoreboardAlGanar();
            alert('¡Correcto! Adivinaste la palabra completa.');
        } else {
            // Cuenta como partida perdida
            setIntentosFallidos(maxIntentos);
            setJuegoTerminado(true);
            alert(`Palabra incorrecta. Has perdido. La palabra era: ${palabraActual.toUpperCase()}`);
        }
    };

    const handleReiniciar = () => {
        setLetrasAdivinadas([]);
        setIntentosFallidos(0);
        setJuegoTerminado(false);
        setGano(false);
        setUsedFullGuess(false);
        // Elegir una nueva palabra aleatoria si tenemos la lista cargada
        if (palabrasList && palabrasList.length > 0) {
            const idx = Math.floor(Math.random() * palabrasList.length);
            setPalabraActual(palabrasList[idx]);
        } else if (palabra) {
            setPalabraActual(palabra);
        }
    };

    // Cargar username y scoreboard desde localStorage al montar
    useEffect(() => {
        try {
            const savedName = localStorage.getItem('ahorcado_username');
            const savedBoard = localStorage.getItem('ahorcado_scoreboard');
            if (savedName) {
                setUserName(savedName);
                setEditingName(false);
            }
            if (savedBoard) {
                setScoreboard(JSON.parse(savedBoard));
            }
        } catch (e) {
            console.error('Error reading localStorage', e);
        }
    }, []);

    function guardarNombre() {
        if (!userName || userName.trim() === '') {
            alert('Por favor ingresa un nombre');
            return;
        }
        const nombre = userName.trim();
        setUserName(nombre);
        setEditingName(false);
        try {
            localStorage.setItem('ahorcado_username', nombre);
        } catch (e) {
            console.error('No se pudo guardar el nombre', e);
        }
    }

    function actualizarScoreboardAlGanar() {
        try {
            const nombre = userName && userName.trim() !== '' ? userName.trim() : 'Anonimo';
            const current = JSON.parse(localStorage.getItem('ahorcado_scoreboard') || '[]');
            const existingIndex = current.findIndex((s) => s.name === nombre);
            if (existingIndex >= 0) {
                current[existingIndex].score += 1;
            } else {
                current.push({ name: nombre, score: 1 });
            }
            // ordenar desc
            current.sort((a, b) => b.score - a.score);
            localStorage.setItem('ahorcado_scoreboard', JSON.stringify(current));
            setScoreboard(current);
        } catch (e) {
            console.error('Error actualizando scoreboard', e);
        }
    }

    return (
        <div style={styles.container}>
            <h1>🎮 Juego del Ahorcado</h1>

            {/* Input para nombre de usuario y mostrar puntaje actual */}
            <div style={{ marginBottom: 12 }}>
                {editingName ? (
                    <div>
                        <input
                            placeholder="Escribe tu nombre"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            style={{ padding: 8, fontSize: 16, marginRight: 8 }}
                        />
                        <button onClick={guardarNombre} style={styles.button}>
                            Guardar Nombre
                        </button>
                    </div>
                ) : (
                    <div style={{ textAlign: 'left' }}>
                        <strong>Jugador:</strong> {userName}
                    </div>
                )}
            </div>

            {/* Tablero de puntuaciones */}
            <Scoreboard scoreboard={scoreboard} currentUser={userName} />

            <div style={styles.palabra}>
                <h4>Palabra:</h4>
                <h4>{palabraProcesada}</h4>
            </div>

            <div style={styles.stats}>
                <p>
                    <strong>Intentos fallidos:</strong> {intentosFallidos} / {maxIntentos}
                </p>
                <p>
                    <strong>Letras adivinadas:</strong> {letrasAdivinadas.join(', ') || 'Ninguna'}
                </p>
            </div>

            {!juegoTerminado ? (
                <div>
                    <button onClick={handleAdivinar} style={styles.button} disabled={!userName || userName.trim() === ''}>
                        {(!userName || userName.trim() === '') ? 'Introduce tu nombre para jugar' : 'Adivinar Letra'}
                    </button>

                    <button
                        onClick={handleFullWordGuess}
                        style={{ ...styles.button, backgroundColor: usedFullGuess ? '#999' : '#f57c00' }}
                        disabled={usedFullGuess || !userName || userName.trim() === ''}
                    >
                        {usedFullGuess ? 'Intento usado' : 'Adivinar palabra (una vez)'}
                    </button>

                    {usedFullGuess && (
                        <div style={{ fontSize: 14, color: '#666', marginTop: 6 }}>
                            Ya utilizaste tu intento de adivinar la palabra completa en esta partida.
                        </div>
                    )}
                </div>
            ) : (
                    <div style={styles.resultado}>
                    {gano ? (
                        <div style={{ color: 'green' }}>
                            <h2>¡Ganaste! 🎉</h2>
                            <p>La palabra era: <strong>{palabraActual.toUpperCase()}</strong></p>
                        </div>
                    ) : (
                        <div style={{ color: 'red' }}>
                            <h2>¡Perdiste! 😢</h2>
                            <p>La palabra era: <strong>{palabraActual.toUpperCase()}</strong></p>
                        </div>
                    )}
                    <button onClick={handleReiniciar} style={styles.buttonReiniciar}>
                        Jugar de Nuevo
                    </button>
                </div>
            )}

            {/* Dibujo ASCII del ahorcado según intentos fallidos */}
            <div style={styles.drawing}>
                <pre>{getAhorcadoDrawing(intentosFallidos)}</pre>
            </div>
        </div>
    );
}

function getAhorcadoDrawing(intentos) {
    const stages = [
        `
      -----
      |   |
          |
          |
          |
          |
      ---------
    `,
        `
      -----
      |   |
      O   |
          |
          |
          |
      ---------
    `,
        `
      -----
      |   |
      O   |
      |   |
          |
          |
      ---------
    `,
        `
      -----
      |   |
      O   |
     \\|   |
          |
          |
      ---------
    `,
        `
      -----
      |   |
      O   |
     \\|/  |
          |
          |
      ---------
    `,
        `
      -----
      |   |
      O   |
     \\|/  |
      |   |
          |
      ---------
    `,
        `
      -----
      |   |
      O   |
     \\|/  |
      |   |
     / \\  |
      ---------
    `,
    ];

    return stages[Math.min(intentos, stages.length - 1)];
}

const styles = {
    container: {
        textAlign: 'center',
        padding: '20px',
        fontFamily: 'Arial, sans-serif',
        maxWidth: '600px',
        margin: '0 auto',
    },
    palabra: {
        fontSize: '28px',
        margin: '20px 0',
        padding: '20px',
        backgroundColor: '#f0f0f0',
        borderRadius: '8px',
        letterSpacing: '10px',
    },
    stats: {
        fontSize: '18px',
        margin: '20px 0',
        textAlign: 'left',
        padding: '10px',
        backgroundColor: '#e8f4f8',
        borderRadius: '8px',
    },
    button: {
        padding: '10px 20px',
        fontSize: '16px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        margin: '10px',
    },
    buttonReiniciar: {
        padding: '10px 20px',
        fontSize: '16px',
        backgroundColor: '#2196F3',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        margin: '10px',
    },
    resultado: {
        padding: '20px',
        margin: '20px 0',
        backgroundColor: '#f9f9f9',
        borderRadius: '8px',
    },
    drawing: {
        fontFamily: 'monospace',
        margin: '20px 0',
        whiteSpace: 'pre',
        backgroundColor: '#f5f5f5',
        padding: '15px',
        borderRadius: '8px',
    },
};
