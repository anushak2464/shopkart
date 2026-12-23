
import Product from '../models/product.js';
import mongoose from 'mongoose';

// GET products with filters and pagination
export async function getProducts(req, res, next) {
    try {
        const {
            category,
            minPrice,
            maxPrice,
            page = 1,
            limit = 10
        } = req.query;

        // Validate page and limit
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (!Number.isInteger(pageNumber) || pageNumber < 1) {
            return res.status(400).json({
                error: 'Page must be a positive integer'
            });
        }

        if (!Number.isInteger(limitNumber) || limitNumber < 1) {
            return res.status(400).json({
                error: 'Limit must be a positive integer'
            });
        }

        // Validate price filters
        if (
            minPrice !== undefined &&
            (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)
        ) {
            return res.status(400).json({
                error: 'minPrice must be a valid non-negative number'
            });
        }

        if (
            maxPrice !== undefined &&
            (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)
        ) {
            return res.status(400).json({
                error: 'maxPrice must be a valid non-negative number'
            });
        }

        if (
            minPrice !== undefined &&
            maxPrice !== undefined &&
            Number(minPrice) > Number(maxPrice)
        ) {
            return res.status(400).json({
                error: 'minPrice cannot be greater than maxPrice'
            });
        }

        const currentPage = pageNumber;
        const pageLimit = Math.min(50, limitNumber);

        // Only active products
        const filter = {
            isActive: true
        };

        // Category filter
        if (category) {
            filter.category = category;
        }

        // Price filter
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }
        }

        const total = await Product.countDocuments(filter);

        const data = await Product.find(filter)
            .skip((currentPage - 1) * pageLimit)
            .limit(pageLimit);

        return res.status(200).json({
            data,
            page: currentPage,
            limit: pageLimit,
            total
        });

    } catch (error) {
        next(error);
    }
}


// GET product by ID
export async function getProductById(req, res, next) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid product ID'
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        return res.status(200).json(product);

    } catch (error) {
        next(error);
    }
}
