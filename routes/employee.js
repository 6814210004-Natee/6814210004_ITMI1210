const express = require('express');
const router = express.Router();
const bcrypt = require("bcryptjs")
const Employee = require('../models/employees')
const Member = require('../models/members')

router.get("/register", (req, res)=>{
    res.render("employee/regis", { old: {} })
})

router.post("/register", async (req, res)=>{
    const { name, email, phone, password, confirmPassword } = req.body
    const existedEmployee = await Employee.findOne({email})
    req.session.old = {name, email, phone}

    if(password !== confirmPassword){
        return res.render("/regis", { error: "Passwords do not match"})
    }
    try{
        const hashedPassword = await bcrypt.hash(password, 10)

        const newEmployee = new Employee({
            name,
            email,
            phone,
            password: hashedPassword,
        })
        if(existedEmployee){
            res.render("employee/regis", { error: "Email already exists"})
        }
        await newEmployee.save()
        res.redirect("/employees/login")
    } catch (error){
        // if (error.code = 11000){
        //     res.render("register/regisindex", { error: "Email already exists" })
        // }
        res.render("employee/regis", { error: "Error registering user " + error.message })  
    }
})

router.get("/login", (req, res) => {
    res.render("employee/login", {message: req.session.message ?? "" })
})

router.post("/login", async (req, res)=>{
    const {email, password } = req.body
    const emp = await Employee.findOne({email})

    if (!emp || !(await emp.comparePassword(password))){
        req.session.message = "Invalid email or password!"
        return res.redirect("/employees/login")
    }
    req.session.emp = emp //เพิ่ม emp เข้าไปใน session
    res.redirect("/employees/index")
})

router.get("/manage", async (req, res) =>{
    if(!req.session.emp){
            res.redirect("/")
    }
    if(req.session.emp.role != "admin"){
            res.render("employee/index")
    }
    const employees = await Employee.find()
    res.render("employee/manage", {employees, title : "manage employee"})
})

router.get("/delete/:id", async(req, res)=>{
    try {
        Employee.findByIdAndDelete(req.params.id, {useFindAndModify: false}).exec(); 
        res.redirect('/employees/manage');
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
})

router.post("/edit", async (req,res)=>{
    const title = "edit employee"
    const edit_id = req.body.id;
    //console.log(edit_id);
    const employee = await Employee.findOne({_id: edit_id}).exec();
    const employees = await Employee.find();
    //console.log(product); 
    res.render('employee/edit', {employee: employee, title: title, employees : employees});
})

router.post("/update", async (req,res)=>{
    const id = req.body.id;
        const data = { 
            name: req.body.name, 
            email: req.body.email, 
            phone: req.body.phone,
            role: req.body.role
    };
    await Employee.findByIdAndUpdate(id, data, {useFindAndModify: false}).exec();
    res.redirect('/employees/manage')
})

router.get("/insert", (req,res)=>{
    res.render('employee/insert')
})

router.post("/insert", async (req,res)=>{
    const { name, email, phone, role, password } = req.body
    const existedEmployee = await Employee.findOne({email})
    req.session.old = {name, email, phone}

    try{
        const hashedPassword = await bcrypt.hash(password, 10)

        const newEmployee = new Employee({
            name,
            email,
            phone,
            password: hashedPassword,
        })
        if(existedEmployee){
            res.render("employee/insert", { error: "Email already exists"})
        }
        await newEmployee.save()
        res.redirect("/employees/manage")
    } catch (error){
        // if (error.code = 11000){
        //     res.render("register/regisindex", { error: "Email already exists" })
        // }
        res.render("employee/insert", { error: "Error registering user " + error.message
        })
    }
})



router.get("/index", (req,res)=>{
    if(!req.session.emp){
        res.redirect('/employees/login')
    }
    res.render('employee/dashboard')
})

router.get("/members", async(req, res)=>{
    if(!req.session.emp){
        res.redirect('/employees/login')
    }
    const members = await Member.find()
    res.render("showmember", {members})
})

router.get("/member/delete/:id", async(req, res)=>{
    try {
        Member.findByIdAndDelete(req.params.id, {useFindAndModify: false}).exec(); 
        res.redirect('/employees/members'); 
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
})

router.post('/memberedit', async (req, res) => {
    const title = "Edit Member";
    try {
        const edit_id = req.body.id;
        //console.log(edit_id);
        const member = await Member.findOne({_id: edit_id}).exec();
        //console.log(product); 
        res.render('memberedit', {member: member, title: title});

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }    
});

router.post("/memberupdate", async (req, res) => {
    const { id, name, email, phone } = req.body;

    try {

        // check duplicate email (except current member)
        const existedMember = await Member.findOne({ 
            email, 
            _id: { $ne: id } 
        });

        if (existedMember) {
            return res.render("members/edit", {
                error: "Email already exists",
                member: { id, name, email, phone }
            });
        }

        await Member.findByIdAndUpdate(id, {
            name,
            email,
            phone
        });

        res.redirect("/employees/members");

    } catch (error) {
        res.render("members/edit", {
            error: "Error updating member",
            member: { id, name, email, phone }
        });
    }
});

router.get("/logout", (req, res)=>{
    req.session.destroy(() =>{
        res.redirect("/employees/login")
    })
})


module.exports = router;