// src/components/WeightDisplay.jsx
import React, { useEffect, useState } from 'react';
import { Button } from './ui/button'

const WeightDisplay = ({ mode, onWeightReceived }) => {
    const [weight, setWeight] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const fetchWeight = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/scale/current');
            const data = await res.json();
            setWeight(data.weight);
            onWeightReceived(data.weight);
        } catch (err) {
            console.error('Ошибка получения веса:', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 bg-white rounded-2xl shadow text-center">
            <h2 className="text-xl font-bold mb-2">Весы ({mode})</h2>
            <div className="text-4xl font-mono mb-3">{weight} кг</div>
            <Button onClick={fetchWeight} disabled={isLoading}>
                {isLoading ? 'Получение...' : 'Получить вес'}
            </Button>
        </div>
    );
};

export default WeightDisplay;
