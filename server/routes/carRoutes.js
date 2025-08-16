const express = require('express');
const router = express.Router();
const {
  getAllCars,
  getCarById,
  addCar,
  updateCar,
  deleteCar,
} = require('../controllers/carController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload'); // ✅ Multer upload middleware

// ✅ Public Routes
router.get('/', getAllCars);
router.get('/:id', getCarById);

// ✅ Admin-only Routes
router.post('/', protect, adminOnly, upload.single('image'), addCar);

// ✅ Update car route with optional image update
router.put('/:id', protect, adminOnly, upload.single('image'), updateCar);

// ✅ Delete car
router.delete('/:id', protect, adminOnly, deleteCar);

// ✅ Update car availability only
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { available } = req.body;
    const car = await require('../models/Car').findByIdAndUpdate(
      req.params.id,
      { available },
      { new: true }
    );

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error updating car availability', error: error.message });
  }
});

module.exports = router;
