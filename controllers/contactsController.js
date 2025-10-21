const ContactsModel = require('../models/contactsModel');

exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await ContactsModel.getAll();
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getContactById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const contact = await ContactsModel.getById(id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createContact = async (req, res) => {
  try {
    const { nome, email, telefone } = req.body;
    if (!nome || !telefone) {
      return res.status(400).json({ error: 'nome and telefone are required' });
    }
    const newContact = await ContactsModel.create({ nome, email, telefone });
    res.status(201).json(newContact);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateContact = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { nome, email, telefone } = req.body;
    const updated = await ContactsModel.update(id, { nome, email, telefone });
    if (!updated) return res.status(404).json({ error: 'Contact not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deleted = await ContactsModel.remove(id);
    if (!deleted) return res.status(404).json({ error: 'Contact not found' });
    res.json({ message: 'Contact deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
