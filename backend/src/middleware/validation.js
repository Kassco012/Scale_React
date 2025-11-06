const { body, validationResult } = require('express-validator');

// Валидация для создания взвешивания
const validateWeighing = [
    body('mode')
        .isIn(['ВВОЗ', 'ВЫВОЗ'])
        .withMessage('Mode must be either ВВОЗ or ВЫВОЗ'),

    body('vehicleNumber')
        .notEmpty()
        .withMessage('Vehicle number is required')
        .isLength({ max: 20 })
        .withMessage('Vehicle number must not exceed 20 characters'),

    body('operator')
        .notEmpty()
        .withMessage('Operator is required'),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }
        next();
    }
];

// Валидация для обновления взвешивания
const validateWeighingUpdate = [
    body('boardNumber')
        .optional()
        .isLength({ max: 50 })
        .withMessage('Board number must not exceed 50 characters'),

    body('vehicleModel')
        .optional()
        .isLength({ max: 100 })
        .withMessage('Vehicle model must not exceed 100 characters'),

    body('cargoType')
        .optional()
        .isLength({ max: 100 })
        .withMessage('Cargo type must not exceed 100 characters'),

    body('buyer')
        .optional()
        .isLength({ max: 200 })
        .withMessage('Buyer must not exceed 200 characters'),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }
        next();
    }
];

module.exports = {
    validateWeighing,
    validateWeighingUpdate
};