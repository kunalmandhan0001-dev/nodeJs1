const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// In-memory array to store playing cards
let cards = [
    { id: 1, suit: 'Hearts', value: 'Ace' },
    { id: 2, suit: 'Spades', value: 'King' },
    { id: 3, suit: 'Diamonds', value: 'Queen' }
];

// Counter for generating unique IDs
let nextId = 4;

// Helper function to find card by ID
const findCardById = (id) => {
    return cards.find(card => card.id === parseInt(id));
};

// Helper function to validate card data
const validateCard = (suit, value) => {
    const validSuits = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
    const validValues = ['Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];
    
    if (!suit || !value) {
        return { valid: false, message: 'Both suit and value are required' };
    }
    
    if (!validSuits.includes(suit)) {
        return { valid: false, message: `Invalid suit. Valid suits: ${validSuits.join(', ')}` };
    }
    
    if (!validValues.includes(value)) {
        return { valid: false, message: `Invalid value. Valid values: ${validValues.join(', ')}` };
    }
    
    return { valid: true };
};

// Routes

// GET /cards - Get all cards
app.get('/cards', (req, res) => {
    try {
        console.log('GET /cards - Retrieving all cards');
        res.status(200).json(cards);
    } catch (error) {
        console.error('Error in GET /cards:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /cards/:id - Get a specific card by ID
app.get('/cards/:id', (req, res) => {
    try {
        const cardId = parseInt(req.params.id);
        console.log(`GET /cards/${cardId} - Retrieving card by ID`);
        
        if (isNaN(cardId)) {
            return res.status(400).json({ error: 'Invalid card ID. ID must be a number.' });
        }
        
        const card = findCardById(cardId);
        
        if (!card) {
            return res.status(404).json({ error: `Card with ID ${cardId} not found` });
        }
        
        res.status(200).json(card);
    } catch (error) {
        console.error('Error in GET /cards/:id:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /cards - Add a new card
app.post('/cards', (req, res) => {
    try {
        console.log('POST /cards - Request body:', req.body);
        const { suit, value } = req.body;
        
        // Check if body is empty
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ 
                error: 'Request body is required',
                expected: { suit: 'string', value: 'string' },
                received: req.body
            });
        }
        
        // Validate input
        const validation = validateCard(suit, value);
        if (!validation.valid) {
            return res.status(400).json({ 
                error: validation.message,
                received: { suit, value }
            });
        }
        
        // Check if card already exists
        const existingCard = cards.find(card => 
            card.suit === suit && card.value === value
        );
        
        if (existingCard) {
            return res.status(409).json({ 
                error: `Card ${value} of ${suit} already exists`,
                existingCard: existingCard
            });
        }
        
        // Create new card
        const newCard = {
            id: nextId++,
            suit: suit,
            value: value
        };
        
        cards.push(newCard);
        console.log(`Card created successfully:`, newCard);
        
        res.status(201).json(newCard);
    } catch (error) {
        console.error('Error in POST /cards:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PUT /cards/:id - Update an existing card
app.put('/cards/:id', (req, res) => {
    try {
        const cardId = parseInt(req.params.id);
        const { suit, value } = req.body;
        console.log(`PUT /cards/${cardId} - Updating card`);
        
        if (isNaN(cardId)) {
            return res.status(400).json({ error: 'Invalid card ID. ID must be a number.' });
        }
        
        // Validate input
        const validation = validateCard(suit, value);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.message });
        }
        
        const cardIndex = cards.findIndex(card => card.id === cardId);
        
        if (cardIndex === -1) {
            return res.status(404).json({ error: `Card with ID ${cardId} not found` });
        }
        
        // Check if updated card would conflict with existing cards
        const existingCard = cards.find(card => 
            card.suit === suit && card.value === value && card.id !== cardId
        );
        
        if (existingCard) {
            return res.status(409).json({ 
                error: `Card ${value} of ${suit} already exists`,
                existingCard: existingCard
            });
        }
        
        // Update card
        cards[cardIndex] = {
            id: cardId,
            suit: suit,
            value: value
        };
        
        res.status(200).json({
            message: `Card with ID ${cardId} updated successfully`,
            card: cards[cardIndex]
        });
    } catch (error) {
        console.error('Error in PUT /cards/:id:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /cards/:id - Delete a card by ID
app.delete('/cards/:id', (req, res) => {
    try {
        const cardId = parseInt(req.params.id);
        console.log(`DELETE /cards/${cardId} - Deleting card`);
        
        if (isNaN(cardId)) {
            return res.status(400).json({ error: 'Invalid card ID. ID must be a number.' });
        }
        
        const cardIndex = cards.findIndex(card => card.id === cardId);
        
        if (cardIndex === -1) {
            return res.status(404).json({ error: `Card with ID ${cardId} not found` });
        }
        
        const deletedCard = cards[cardIndex];
        cards.splice(cardIndex, 1);
        
        res.status(200).json({
            message: `Card with ID ${cardId} removed`,
            card: deletedCard
        });
    } catch (error) {
        console.error('Error in DELETE /cards/:id:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /cards/suit/:suit - Get all cards of a specific suit
app.get('/cards/suit/:suit', (req, res) => {
    try {
        const suit = req.params.suit;
        const validSuits = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
        console.log(`GET /cards/suit/${suit} - Getting cards by suit`);
        
        if (!validSuits.includes(suit)) {
            return res.status(400).json({ 
                error: `Invalid suit. Valid suits: ${validSuits.join(', ')}` 
            });
        }
        
        const suitCards = cards.filter(card => card.suit === suit);
        
        res.status(200).json({
            suit: suit,
            count: suitCards.length,
            cards: suitCards
        });
    } catch (error) {
        console.error('Error in GET /cards/suit/:suit:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /stats - Get collection statistics
app.get('/stats', (req, res) => {
    try {
        console.log('GET /stats - Getting collection statistics');
        const stats = {
            totalCards: cards.length,
            cardsBySuit: {
                Hearts: cards.filter(card => card.suit === 'Hearts').length,
                Diamonds: cards.filter(card => card.suit === 'Diamonds').length,
                Clubs: cards.filter(card => card.suit === 'Clubs').length,
                Spades: cards.filter(card => card.suit === 'Spades').length
            },
            lastCardId: nextId - 1,
            availableCards: cards.map(card => `${card.value} of ${card.suit}`)
        };
        
        res.status(200).json(stats);
    } catch (error) {
        console.error('Error in GET /stats:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 404 handler for undefined routes - FIXED VERSION
app.use((req, res) => {
    console.log(`404 - Route not found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({ 
        error: 'Route not found',
        requestedPath: req.originalUrl,
        method: req.method,
        availableRoutes: [
            'GET /cards - Get all cards',
            'GET /cards/:id - Get card by ID',
            'POST /cards - Add new card',
            'PUT /cards/:id - Update card by ID',
            'DELETE /cards/:id - Delete card by ID',
            'GET /cards/suit/:suit - Get cards by suit',
            'GET /stats - Get collection statistics'
        ]
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled Error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
});

// Start server
app.listen(PORT, () => {
    console.log(`🃏 Playing Card Collection API is running!`);
    console.log(`🚀 Server: http://localhost:${PORT}`);
    console.log(`📝 Available endpoints:`);
    console.log(`   GET    /cards           - Get all cards`);
    console.log(`   GET    /cards/:id       - Get card by ID`);
    console.log(`   POST   /cards           - Add new card`);
    console.log(`   PUT    /cards/:id       - Update card`);
    console.log(`   DELETE /cards/:id       - Delete card`);
    console.log(`   GET    /cards/suit/:suit - Get cards by suit`);
    console.log(`   GET    /stats           - Get statistics`);
    console.log(`\n💡 Test with tools like Postman, Thunder Client, or curl`);
    console.log(`\n🔧 Debug mode enabled - Check console for request logs`);
});

module.exports = app;