// src/components/VehicleForm.jsx
import React, { useState } from 'react';
import { Button } from './ui/button'

const VehicleForm = ({ onSave }) => {
    const [form, setForm] = useState({
        plateNumber: '',
        model: '',
        cargoType: '',
        customer: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.plateNumber || !form.model || !form.cargoType || !form.customer) {
            alert('Заполните все поля');
            return;
        }

        onSave(form);
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-white rounded-2xl shadow space-y-3">
            <h2 className="text-xl font-bold">Данные автомобиля</h2>

            <input
                type="text"
                name="plateNumber"
                placeholder="Номер машины"
                value={form.plateNumber}
                onChange={handleChange}
                className="border p-2 rounded w-full"
            />

            <input
                type="text"
                name="model"
                placeholder="Модель машины"
                value={form.model}
                onChange={handleChange}
                className="border p-2 rounded w-full"
            />

            <input
                type="text"
                name="cargoType"
                placeholder="Тип груза"
                value={form.cargoType}
                onChange={handleChange}
                className="border p-2 rounded w-full"
            />

            <input
                type="text"
                name="customer"
                placeholder="Покупатель"
                value={form.customer}
                onChange={handleChange}
                className="border p-2 rounded w-full"
            />

            <Button type="submit" className="w-full">Сохранить данные</Button>
        </form>
    );
};

export default VehicleForm;
