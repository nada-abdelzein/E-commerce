const express = require('express');
const cookieParser = require('cookie-parser') 
const session = require('express-session') // Import express-session
require('dotenv').config()
const app = express();
app.use(express.json()) 
app.use(cookieParser()) 
app.use(session({ 
  secret: process.env.SESSION_SECRET, // Set a secret for session 
  resave: false, 
  saveUninitialized: true, 
  cookie: { 
    maxAge: 120000 // Set session expiration time to 2 minutes (in milliseconds) 
  }, 
  //store: new MongoStore({ mongooseConnection: mongoose.connection }) // Configure session store 
}))


app.use(express.urlencoded({extended:true}));
app.use(express.static('upload'));
const cors =require("cors");
app.use(cors()) ;  

const auth = require("./routes/Auth");
const product= require("./routes/product");
const category= require("./routes/category");
const admen= require("./routes/admen");
const order= require("./routes/order");
app.listen(1000,"localhost",()=>{
    
   console.log("server is run");
});

app.use("/auth",auth);
app.use("/product",product);
app.use("/category",category);
app.use("/admen",admen);
app.use("/order",order);


// Route to set cookie 
app.get('/set-cookie', (req, res) => { 
   req.session.cookieName = 'cookieValue'; // Set value in session 
   res.send('Cookie is set'); 
 }); 
  
 // Route to get cookie 
 app.get('/get-cookie', (req, res) => { 
   const cookieValue = req.session.cookieName; // Retrieve value from session 
   res.send('Cookie Value: ' + cookieValue); 
 });


 // Error Handling 
app.use((err, req, res, next) => { 
  console.error(err.stack); 
  res.status(500).send('Something broke!'); 
});