import Customer from '../models/customer.js';

export async function getAllCustomers(req, res, next) {
    try {
        const customers = await Customer.find();

        res.json(customers);

    } catch (error) {
        next(error);
    }
}