import React from 'react';

export default function Scoreboard({ scoreboard = [], currentUser = '' }) {
    const top = scoreboard.slice(0, 5);

    const current = scoreboard.find((s) => s.name === (currentUser && currentUser.trim() !== '' ? currentUser.trim() : ''));

    return (
        <div style={styles.container}>
            <h3>🏆 Tabla de Puntuaciones</h3>
            {top.length === 0 ? (
                <p>No hay puntuaciones aún. Sé el primero en ganar una palabra.</p>
            ) : (
                <ol style={styles.list}>
                    {top.map((s, idx) => (
                        <li key={s.name + idx} style={s.name === currentUser ? styles.current : undefined}>
                            <strong>{s.name}</strong> — {s.score} palabra{ s.score !== 1 ? 's' : '' }
                        </li>
                    ))}
                </ol>
            )}

            {current ? (
                <p style={styles.currentScore}>
                    Tu puntaje: <strong>{current.score}</strong>
                </p>
            ) : currentUser ? (
                <p style={styles.currentScore}>Aún no has adivinado ninguna palabra.</p>
            ) : null}
        </div>
    );
}

const styles = {
    container: {
        textAlign: 'left',
        padding: '10px',
        backgroundColor: '#fff7e6',
        borderRadius: 8,
        marginBottom: 16,
    },
    list: {
        paddingLeft: 18,
        margin: 0,
    },
    current: {
        backgroundColor: '#e6f7ff',
        padding: '4px 6px',
        borderRadius: 4,
    },
    currentScore: {
        marginTop: 8,
        fontStyle: 'italic',
    },
};
