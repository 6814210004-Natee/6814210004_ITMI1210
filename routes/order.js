const express = require('express');
const router = express.Router();
const Product = require('../models/products')
const Sale = require('../models/sales');
const Employee = require('../models/employees')

router.get("/checkout", (req, res)=>{
    if(!req.session.user){
        return res.redirect("/login")
    }

    const {product_id, name, price, quantity} = req.query
    const total = Number(price) * Number(quantity)
    res.render("order/checkout", { product_id, name, price, quantity, total })
})


router.post('/payment', async (req,res)=>{

   try{

        const product_id = req.body.product_id
        const quantity = parseInt(req.body.quantity)

        const product = await Product.findById(product_id)

        const newSale = new Sale({

            product: product_id,
            member: req.session.user._id,
            price: req.body.price,
            quantity: quantity,
            totalPrice: req.body.total,
            payMethod: req.body.method

        })

        await newSale.save()

        // ลด stock
        if(quantity > product.quantity){
            return res.send("สินค้าในคลังไม่เพียงพอ")
        }
        else{
            product.quantity -= quantity
        }
        
        await product.save()

        res.render("order/success")

    }catch(error){

        res.status(500).json({message:error.message})

    }
})

module.exports = router