const express = require('express');
const router = express.Router();
const Product = require('../models/products')
const Member = require('../models/members')
const Sale = require('../models/sales');
const bcrypt = require("bcryptjs")

//เรียกใช้งาน Multer และกำหนด options
const multer = require('multer');
const { render } = require('ejs');


const storage = multer.diskStorage({
    destination:function(req, file, cb){
        cb(null, './public/images/products') //file part
    },
    filename:function(req, file, cb){
        cb(null, Date.now()+".jpg") //auto filename
    }
})

const upload = multer({
    storage:storage
})





const title = "ITMI Shop";

// router.get('/', (req, res)=>{
//     Product.find().exec((err, doc)=>{
//         res.render('index.ejs', {products:doc, title: title});
//     })    
// })

router.get("/", async (req, res) => {
    try {
        const products = await Product.find(); // ดึงข้อมูลทั้งหมดจาก DB
        res.render("index", {products:products, title: title, error: ""}); // ส่งไปที่ index.ejs
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

router.get('/addForm', (req, res)=>{
    const title = "Add New Product";
    res.render('form',{title: title});
})

router.get('/manage', async (req, res)=>{
    const title = "Manage Product";
    try {
        if(!req.session.emp){
            res.render("employee/login")
        }
        const products = await Product.find(); 
        res.render("manage", {products:products, title: title}); 
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
})

router.get("/analysis", async (req,res)=>{

    const products = await Product.find()

    const result = []

    for(const p of products){

        const sales = await Sale.find({product:p._id})

        let totalSold = 0
        let revenue = 0

        sales.forEach(s=>{
            totalSold += s.quantity
            revenue += s.totalPrice
        })

        result.push({
            name:p.name,
            price:p.price,
            totalSold,
            revenue
        })

    }

res.render("analysis",{products:result})

})

router.post('/insert', upload.single("image"), async (req, res) => {
    //console.log(req.file);
    try {
        // บันทึกข้อมูลสินค้า
        const newProduct = new Product({ 
            name: req.body.name,
            quantity: req.body.quantity,
            price: req.body.price,
            image: req.file.filename,

            description: req.body.description 
        });
        const savedProduct = await newProduct.save();
        res.redirect('/manage');

        //res.status(201).json({ message: "Product added", product: savedProduct });

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }    
});

router.get('/delete/:id', async (req, res)=>{
    //console.log("Deltete ID: ", req.params.id);
    try {
        Product.findByIdAndDelete(req.params.id, {useFindAndModify: false}).exec(); 
        res.redirect('/manage'); 
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
})

// 🔹 Route สำหรับค้นหาสินค้าตามตัวกรองที่ผู้ใช้ป้อน
router.get("/findindex", async (req, res) => {
    res.render('find');
});

router.get("/find", async (req, res) => {
    try {
        let query = {};

        if (req.query.name) {
            query.name = { $eq: req.query.name }; // ค้นหาสินค้าชื่อที่ตรงกับค่าที่ป้อน
        }
        if (req.query.minPrice) {
            query.price = { ...query.price, $gte: parseInt(req.query.minPrice) }; // ค้นหาราคามากกว่าหรือเท่ากับ
        }
        if (req.query.maxPrice) {
            query.price = { ...query.price, $lte: parseInt(req.query.maxPrice) }; // ค้นหาราคาน้อยกว่าหรือเท่ากับ
        }
        if (req.query.exclude) {
            query.name = { $ne: req.query.exclude }; // ค้นหาสินค้าที่ไม่ใช่ชื่อที่กำหนด
        }
        if (req.query.highPriceOnly) {
            query.price = { $gt: 5000 }; // แสดงเฉพาะสินค้าที่ราคาเกิน 5000
        }
        if (req.query.lowPriceOnly) {
            query.price = { $lt: 2000 }; // แสดงเฉพาะสินค้าที่ราคาต่ำกว่า 2000
        }

        const products = await Product.find(query);
        res.render("findResults", { products, title: "ผลการค้นหา" });

    } catch (error) {
        res.status(500).send("เกิดข้อผิดพลาด: " + error.message);
    }
});


router.get('/search', async (req, res) => {
    try {
        const min = req.query.min ? Number(req.query.min) : null
        const max = req.query.max ? Number(req.query.max) : null

        const query = {}

        if (min !== null) query.price = { ...query.price, $gte: min }
        if (max !== null) query.price = { ...query.price, $lte: max }

        const products = await Product.find(query)

        res.render("index", { 
            products: products,
            title: "Product List"
        })

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }    
    
});
//REGISTER

router.get("/register", (req, res)=>{
    res.render("register/regisindex", { old: {} })
})




router.post('/edit', async (req, res) => {
    const title = "Edit Product";
    try {
        const edit_id = req.body.id;
        //console.log(edit_id);
        product = await Product.findOne({_id: edit_id}).exec();
        //console.log(product); 
        res.render('formedit', {product: product, title: title});

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }    
});

router.post('/update', upload.single("image"), async (req, res) => {  
    try {
        const id = req.body.id;
        const data = { 
            name: req.body.name,
            quantity: req.body.quantity,
            price: req.body.price, 
            description: req.body.description 
        };
        if (req.file) {
            data.image = req.file.filename;
        }
        
        // console.log("รหัสสินค้า: ", id);
        // console.log("รายละเอียดสินค้า: ", data);

        await Product.findByIdAndUpdate(id, data, {useFindAndModify: false}).exec();
        await res.redirect('/manage');

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }    
});

// SALE

router.get("/sales/all", async (req, res) => {
    if(!req.session.emp){
        res.redirect('/employees/login')
    }
    const sales = await Sale.find().populate("product").populate("member")
    res.render("sales/showsale", {sales})
})

router.get("/sales/new", async(req, res)=>{
    const products = await Product.find();
    const members = await Member.find();
    res.render("sales/newsale", {products, members })
})

router.post("/sales/insert", async (req,res)=>{
    const { product, member, payMethod, quantity } = req.body
    const productData = await Product.findById(product)
    const totalPrice = productData.price * quantity

    const newSale = new Sale({
        product,
        member,
        payMethod,
        quantity,
        totalPrice
    })

    await newSale.save();
    res.redirect("/sales/all");
})

// router.post("/sales/buy", async (req,res)=>{
//     const { product, member, paymentMethod, quantity } = req.body
//     const productData = await Product.findById(product)
//     const totalPrice = productData.price * quantity
   
//     if(!req.session.user){
//        res.render("index", {error : "Please login before making purchases"})
//     }
//     const newSale = new Sale({
//         product,
//         member,
//         quantity,
//         totalPrice
//     })

//     const savedSale = await newSale.save()   // save and get sale

//     const newPayment = new Payment({
//         sale: savedSale._id,   // ← this is the sale id
//         amount : totalPrice,
//         method : paymentMethod,
//         paymentDate: new Date()
//     })

//     await newPayment.save()

//     res.redirect("/");
// })



router.post("/register", async (req, res)=>{
    const { name, email, phone, password, confirmPassword } = req.body
    const existedMember = await Member.findOne({email})
    req.session.old = {name, email, phone}
    req.session.old = req.body

    if(password !== confirmPassword){
        return res.render("register/regisindex", { error: "Passwords do not match"})
    }
    try{
        const hashedPassword = await bcrypt.hash(password, 10)

        const newMember = new Member({
            name,
            email,
            phone,
            password: hashedPassword,
        })
        if(existedMember){
            res.render("register/regisindex", { error: "Email already exists"})
        }
        await newMember.save()
        res.redirect("/")
    } catch (error){
        // if (error.code = 11000){
        //     res.render("register/regisindex", { error: "Email already exists" })
        // }
        res.render("register/regisindex", { error: "Error registering user" })  
    }
})

router.get("/login", (req, res) => {
    res.render("login", {message: req.session.message ?? "" })
})

router.post("/login", async (req, res)=>{
    const {email, password } = req.body
    const user = await Member.findOne({email})

    if (!user || !(await user.comparePassword(password))){
        req.session.message = "Invalid email or password!"
        return res.redirect("/login")
    }
    req.session.user = user //เพิ่ม user เข้าไปใน session
    res.redirect("/")
})

router.get("/dashboard",async (req, res)=> {

    if (!req.session.user._id){
        return res.redirect("/login")
    }
    const users = await Member.find()
    res.render("dashboard");
})

router.get("/logout", (req, res)=>{
    req.session.destroy(() =>{
        res.redirect("/login")
    })
})



router.get('/filter', async (req, res) => {
    try {

        const start = req.query.start
        const end = req.query.end

        const query = {}

        if (start || end) {
            query.date = {}

            if (start) query.date.$gte = new Date(start)
            if (end) query.date.$lte = new Date(end)
        }

        const sales = await Sale.find(query)
            .populate("product")
            .populate("member")

        res.render("sales/showsale", { sales })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})













router.get('/:id', async (req, res)=>{
    const title = "Product Detail";    
    try {
        const product_id = req.params.id;
        product = await Product.findOne({_id: product_id}).exec();
        // if(!req.session.user){
        //     res.redirect("/")
        // }

        //console.log(product);
        res.render("product", {product:product, title: title}); 

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
})

module.exports = router;


        // const savedProduct = await newProduct.save();
        // res.redirect('/');

        // const newProduct = new Product({ 
        //     name: req.body.name, 
        //     price: req.body.price, 
        //     image: req.file.filename, 

        //     description: req.body.description 
        // });
        // const savedProduct = await newProduct.save();
        // res.redirect('/');