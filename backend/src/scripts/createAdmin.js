const bcrypt = require('bcrypt');
const { sequelize } = require('../src/config/database');
const User = require('../src/models/User');

async function createAdmin() {
    try {
        // Подключение к БД
        await sequelize.sync();
        console.log('✅ Database connected');

        // Проверка существования админа
        const existingAdmin = await User.findOne({ where: { username: 'admin' } });

        if (existingAdmin) {
            console.log('⚠️  Admin user already exists!');
            console.log('Username: admin');
            process.exit(0);
        }

        // Создание админа
        await User.create({
            username: 'admin',
            email: 'admin@kazminerals.com',
            password: 'admin123', // Будет автоматически захешировано
            fullName: 'Администратор',
            role: 'ADMIN',
            isActive: true
        });

        console.log('✅ Admin user created successfully!');
        console.log('');
        console.log('Login credentials:');
        console.log('  Username: admin');
        console.log('  Password: admin123');
        console.log('');
        console.log('⚠️  ВАЖНО: Измените пароль после первого входа!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating admin:', error);
        process.exit(1);
    }
}

createAdmin();