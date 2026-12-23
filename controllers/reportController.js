import Order from '../models/order.js';

export async function getTopProducts(req, res, next) {
    try {
        const report = await Order.aggregate([
            {
                $unwind: '$items'
            },
            {
                $group: {
                    _id: '$items.productId',
                    name: { $first: '$items.name' },
                    sku: { $first: '$items.sku' },
                    totalQtySold: { $sum: '$items.qty' },
                    totalRevenue: {
                        $sum: {
                            $multiply: ['$items.price', '$items.qty']
                        }
                    }
                }
            },
            {
                $sort: {
                    totalQtySold: -1
                }
            },
            {
                $limit: 10
            },
            {
                $project: {
                    _id: 0,
                    productId: '$_id',
                    name: 1,
                    sku: 1,
                    totalQtySold: 1,
                    totalRevenue: 1
                }
            }
        ]);

        res.status(200).json(report);
    } catch (error) {
        next(error);
    }
}