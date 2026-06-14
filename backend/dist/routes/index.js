"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
/**
 * @route   GET /
 * @desc    Root API message
 * @access  Public
 */
router.get('/', (req, res) => {
    res.send('Clinic Automation Backend Running');
});
/**
 * @route   GET /health
 * @desc    Health check endpoint for application status monitoring
 * @access  Public
 */
router.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});
exports.default = router;
