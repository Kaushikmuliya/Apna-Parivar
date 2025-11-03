const express = require('express');
const router = express.Router();
const Person = require('../models/Person');
const Family = require('../models/Family');
const { protect } = require('../middleware/auth');

// POST /api/person - Add a person
router.post('/', protect, async (req, res) => {
    try {
        const { familyId, firstName, lastName, middleName, gender, dateOfBirth, dateOfDeath, isAlive, bio, occupation, location, contactInfo, addedBy } = req.body;
        if (!familyId || !firstName) {
            return res.status(400).json({ message: 'familyId and firstName are required' });
        }
        const person = new Person({
            family: familyId,
            firstName,
            lastName,
            middleName,
            gender,
            dateOfBirth,
            dateOfDeath,
            isAlive,
            bio,
            occupation,
            location,
            contactInfo,
            addedBy: req.user._id
        });
        await person.save();
        // Add person to family's people array
        await Family.findByIdAndUpdate(familyId, { $addToSet: { people: person._id } });
        res.status(201).json({ message: 'Person added', person });
    } catch (error) {
        console.error('Error adding person:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/person/:id - Update a person
router.put('/:id', protect, async (req, res) => {
    try {
        const person = await Person.findById(req.params.id);
        if (!person) {
            return res.status(404).json({ message: 'Person not found' });
        }
        // Only allow updates to certain fields
        const updatableFields = ['firstName', 'lastName', 'middleName', 'gender', 'dateOfBirth', 'dateOfDeath', 'isAlive', 'bio', 'occupation', 'location', 'contactInfo', 'profilePicture'];
        updatableFields.forEach(field => {
            if (req.body[field] !== undefined) {
                person[field] = req.body[field];
            }
        });
        await person.save();
        res.json({ message: 'Person updated', person });
    } catch (error) {
        console.error('Error updating person:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/person/link - Link relationships (father, mother, spouses, children, siblings)
router.put('/link', protect, async (req, res) => {
    try {
        const { personId, father, mother, spouses, children, siblings } = req.body;
        const person = await Person.findById(personId);
        if (!person) {
            return res.status(404).json({ message: 'Person not found' });
        }
        if (father !== undefined) person.father = father;
        if (mother !== undefined) person.mother = mother;
        if (spouses !== undefined) person.spouses = spouses;
        if (children !== undefined) person.children = children;
        if (siblings !== undefined) person.siblings = siblings;
        await person.save();
        res.json({ message: 'Relationships linked', person });
    } catch (error) {
        console.error('Error linking relationships:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/person/:id - Delete a person
router.delete('/:id', protect, async (req, res) => {
    try {
        const person = await Person.findById(req.params.id);
        if (!person) {
            return res.status(404).json({ message: 'Person not found' });
        }
        // Remove person from family's people array
        await Family.findByIdAndUpdate(person.family, { $pull: { people: person._id } });
        await person.deleteOne();
        res.json({ message: 'Person deleted' });
    } catch (error) {
        console.error('Error deleting person:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
