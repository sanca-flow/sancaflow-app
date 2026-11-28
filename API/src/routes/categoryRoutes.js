const express = require('express');

const router = express.Router();
const categories = [
  { id: 'basquete', name: 'Basquete' },
  { id: 'natacao', name: 'Natação' },
  { id: 'futebol', name: 'Futebol' },
  { id: 'tenis', name: 'Tênis' },
  { id: 'beach', name: 'Beach tênis' },
  { id: 'handebol', name: 'Handebol' },
  { id: 'ginastica', name: 'Ginástica' },
  { id: 'volei', name: 'Vôlei' },
  { id: 'mesa', name: 'Tênis de mesa' },
  { id: 'lazer', name: 'Lazer' },
  { id: 'corrida', name: 'Corrida' },
];

router.get('/', (_req, res) => {
  res.json({ data: categories });
});

module.exports = router;
