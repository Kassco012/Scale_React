//src/components/TaringQueue.jsx
import React, { useEffect, useState } from 'react';
import { Button } from './ui/button'

const TaringQueue = ({ onSelectVehicle }) => {
    const [queue, setQueue] = useState([]);

    useEffect(() => {
        // загрузка очереди машин с сервера
        fetch('/api/vehicles/queue')
            .then(res => res.json())
            .then(data => setQueue(data))
            .catch(err => console.error('Ошибка загрузки очереди:', err));
    }, []);

    const handleSelect = (vehicle) => {
        onSelectVehicle(vehicle);
    };

    return (
        <div className="p-4 bg-white rounded-2xl shadow">
            <h2 className="text-xl font-bold mb-3">Очередь машин на тарировке</h2>
            {queue.length === 0 ? (
                <p>Очередь пуста</p>
            ) : (
                <ul className="space-y-2">
                    {queue.map(v => (
                        <li key={v.id} className="flex justify-between items-center border p-2 rounded-lg">
                            <span>{v.plateNumber} — {v.driverName}</span>
                            <Button onClick={() => handleSelect(v)}>Выбрать</Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default TaringQueue;
