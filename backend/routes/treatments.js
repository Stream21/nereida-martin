const { Router } = require('express');
const treatmentCatalog = require('../services/treatmentCatalogService');

const router = Router();

router.get('/popular', async (req, res) => {
  try {
    const treatments = await treatmentCatalog.listPopularPublic({
      limit: req.query.limit,
    });
    res.json({ treatments });
  } catch (err) {
    console.error('Error fetching popular treatments:', err);
    res.status(500).json({ error: 'Error al obtener tratamientos populares' });
  }
});

router.get('/showcase', async (req, res) => {
  try {
    const treatments = await treatmentCatalog.listPublicTreatments({ showcase: true });
    res.json(treatments);
  } catch (err) {
    console.error('Error fetching treatment showcase:', err);
    res.status(500).json({ error: 'Error al obtener tratamientos' });
  }
});

router.get('/', async (req, res) => {
  try {
    const treatments = await treatmentCatalog.listPublicTreatments({ showcase: false });
    res.json(treatments);
  } catch (err) {
    console.error('Error fetching treatments:', err);
    res.status(500).json({ error: 'Error al obtener tratamientos' });
  }
});

module.exports = router;
