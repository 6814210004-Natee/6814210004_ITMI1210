const express = require('express');
const app = express();
const path = require('path');

const session = require("express-session")

const router = require('./routes/myrouter');

require('./config/db')

const Emprouter = require('./routes/employee');
const Orderrouter = require('./routes/order');
const paymentRoutes = require("./routes/payment")

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.urlencoded({extended:false}))

app.use(session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true,
    cookie: {
        maxAge: 1000 * 60 * 30
    }
}))

app.use((req, res, next)=>{
    res.locals.emp = req.session.emp || null
    res.locals.user = req.session.user || null
    res.locals.old = req.session.old || null
    next();
})

app.use(router);
app.use("/employees", Emprouter);
app.use("/orders", Orderrouter);
app.use("/payments",paymentRoutes)

app.use(express.static(path.join(__dirname, 'public')));

app.listen(8080, ()=>{
    console.log("Starting server at port: 8080");
})



