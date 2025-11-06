import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
    ru: {
        translation: {
            // Общие
            'app.title': 'Система учета автовесов',
            'app.company': 'Kaz Minerals',

            // Навигация
            'nav.home': 'Главная',
            'nav.weighing': 'Взвешивание',
            'nav.cameras': 'Камеры',
            'nav.history': 'История',
            'nav.reports': 'Отчеты',
            'nav.logout': 'Выйти',

            // Режимы
            'mode.import': 'ВВОЗ',
            'mode.export': 'ВЫВОЗ',

            // Статусы
            'status.in_process': 'В обработке',
            'status.waiting_tara': 'Ожидает тару',
            'status.waiting_brutto': 'Ожидает брутто',
            'status.completed': 'Завершено',

            // Кнопки
            'button.save': 'Сохранить',
            'button.cancel': 'Отмена',
            'button.start': 'Запустить',
            'button.stop': 'Остановить',
            'button.capture': 'Сфотографировать',
            'button.login': 'Войти',

            // Формы
            'form.vehicle_number': 'Номер машины',
            'form.trailer_number': 'Номер прицепа',
            'form.board_number': 'Бортовой номер',
            'form.vehicle_model': 'Модель машины',
            'form.cargo_type': 'Тип груза',
            'form.buyer': 'Покупатель',
            'form.notes': 'Заметки',

            // Вес
            'weight.brutto': 'Брутто',
            'weight.tara': 'Тара',
            'weight.netto': 'Нетто',
            'weight.current': 'Текущий вес',

            // Сообщения
            'message.success': 'Успешно',
            'message.error': 'Ошибка',
            'message.loading': 'Загрузка...'
        }
    },
    en: {
        translation: {
            'app.title': 'Auto Weighing System',
            'app.company': 'Kaz Minerals',

            'nav.home': 'Home',
            'nav.weighing': 'Weighing',
            'nav.cameras': 'Cameras',
            'nav.history': 'History',
            'nav.reports': 'Reports',
            'nav.logout': 'Logout',

            'mode.import': 'IMPORT',
            'mode.export': 'EXPORT',

            'status.in_process': 'In Process',
            'status.waiting_tara': 'Waiting Tara',
            'status.waiting_brutto': 'Waiting Brutto',
            'status.completed': 'Completed',

            'button.save': 'Save',
            'button.cancel': 'Cancel',
            'button.start': 'Start',
            'button.stop': 'Stop',
            'button.capture': 'Capture',
            'button.login': 'Login',

            'form.vehicle_number': 'Vehicle Number',
            'form.trailer_number': 'Trailer Number',
            'form.board_number': 'Board Number',
            'form.vehicle_model': 'Vehicle Model',
            'form.cargo_type': 'Cargo Type',
            'form.buyer': 'Buyer',
            'form.notes': 'Notes',

            'weight.brutto': 'Brutto',
            'weight.tara': 'Tara',
            'weight.netto': 'Netto',
            'weight.current': 'Current Weight',

            'message.success': 'Success',
            'message.error': 'Error',
            'message.loading': 'Loading...'
        }
    },
    kz: {
        translation: {
            'app.title': 'Автотаразы есепке алу жүйесі',
            'app.company': 'Kaz Minerals',

            'nav.home': 'Басты бет',
            'nav.weighing': 'Өлшеу',
            'nav.cameras': 'Камералар',
            'nav.history': 'Тарих',
            'nav.reports': 'Есептер',
            'nav.logout': 'Шығу',

            'mode.import': 'ӘКЕЛУ',
            'mode.export': 'ШЫҒАРУ',

            'status.in_process': 'Өңделуде',
            'status.waiting_tara': 'Тара күтуде',
            'status.waiting_brutto': 'Брутто күтуде',
            'status.completed': 'Аяқталды',

            'button.save': 'Сақтау',
            'button.cancel': 'Болдырмау',
            'button.start': 'Бастау',
            'button.stop': 'Тоқтату',
            'button.capture': 'Суретке түсіру',
            'button.login': 'Кіру',

            'form.vehicle_number': 'Көлік нөмірі',
            'form.trailer_number': 'Тіркеме нөмірі',
            'form.board_number': 'Борттық нөмір',
            'form.vehicle_model': 'Көлік үлгісі',
            'form.cargo_type': 'Жүк түрі',
            'form.buyer': 'Сатып алушы',
            'form.notes': 'Ескертпелер',

            'weight.brutto': 'Брутто',
            'weight.tara': 'Тара',
            'weight.netto': 'Нетто',
            'weight.current': 'Ағымдағы салмақ',

            'message.success': 'Сәтті',
            'message.error': 'Қате',
            'message.loading': 'Жүктелуде...'
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: localStorage.getItem('language') || 'ru',
        fallbackLng: 'ru',
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;