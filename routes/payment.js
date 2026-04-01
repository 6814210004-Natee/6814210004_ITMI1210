// routes/payment.js
const express = require("express")
const router = express.Router()

const Sale = require("../models/sales")

router.get("/report", async (req,res)=>{
    try{

        const {start,end} = req.query

        let filter = {}

        if(start && end){

        filter.date = {
        $gte: new Date(start),
        $lte: new Date(end)
        }

        }

        const payments = await Sale.find(filter)
            .populate("member")
            .sort({date:-1})

        const formatted = payments.map(p => ({
                member:p.member,
                amount:p.totalPrice,
                method:p.payMethod,
                date:p.date
            }))

        res.render("payment/report",{payments:formatted})

        }
        catch(err){

        console.log(err)
        res.send("Error loading payment report")

        }

        })

module.exports = router