const router = require("express").Router();
const conn =require("../db/dbconnection");
const {body, validationResult} = require("express-validator");
const util = require("util"); 
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken"); 
const dotenv = require("dotenv"); 
dotenv.config(); 
const crypto = require("crypto");
const authorized = require("../middleware/authorize");


// Generating a random key and IV for 3DES encryption 
const key = crypto.randomBytes(24); // 24 bytes key for Triple DES 
const iv = crypto.randomBytes(8); // 8 bytes IV for Triple DES 
 
// Encryption function using 3DES 
function encrypt(text) { 
  const cipher = crypto.createCipheriv('des-ede3-cbc', Buffer.from(key), iv); 
  let encrypted = cipher.update(text, 'utf8', 'base64'); 
  encrypted += cipher.final('base64'); 
  return encrypted; 
} 
 
// // Decryption function using 3DES 
// function decrypt(text) { 
//   const decipher = crypto.createDecipheriv('des-ede3-cbc', Buffer.from(key), iv); 
//   let decrypted = decipher.update(text, 'base64', 'utf8'); 
//   decrypted += decipher.final('utf8'); 
//   return decrypted; 
// } 

// Decryption function using 3DES 
function decrypt(text) { 
  try { 
    const decipher = crypto.createDecipheriv( 
      "des-ede3-cbc", 
      Buffer.from(key), 
      iv 
    ); 
    let decrypted = decipher.update(text, "base64", "utf8"); 
    decrypted += decipher.final("utf8"); 
    return decrypted; 
  } catch (error) { 
    console.error("Decryption Error:", error); 
    throw error; 
  } 
}


router.post("/register" ,body("email").isEmail().withMessage("please enter a vaild email."),
 body("password").isLength({min: 8, max: 12})
 .withMessage("password should be between (8-12) character"),
 body("phone").isString().withMessage("Please enter a valid phone."), 
 body("name").isString().withMessage("please enter a valid name.")
 .isLength({min:10, max:20}).withMessage("name should be between (10-20)charcter."),
 async (req ,res) =>{
    try{
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({errors :errors.array() });
        }
        const query = util.promisify(conn.query).bind(conn); 
        const checkEmailExists = await query(
          "select * from users where email = ?",
          [req.body.email]
        );
        if (checkEmailExists.length > 0) {
          res.status(400).json({
            errors: [
              {
                msg: "email already exists !",
              },
            ],
          });
        }
        const userData = {
            name: req.body.name,
            status: "active",
            email: req.body.email,
            password: await bcrypt.hash(req.body.password, 10),
            token: jwt.sign({ email: req.body.email }, process.env.JWT_SECRET, { expiresIn: '1h' }) ,
            phone:encrypt(req.body.phone), // Encrypt phone number 
          };
    
          
          await query("insert into users set ? ", userData);
          delete userData.password;
          res.status(200).json(userData);
    }catch(err){
        res.status(500).json({err : err});
    }
});


router.post(
    "/login",
    body("email").isEmail().withMessage("please enter a valid email!"),
    body("password")
      .isLength({ min: 8, max: 12 })
      .withMessage("password should be between (8-12) character"),
    async (req, res) => {
      try {
       
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
          return res.status(400).json({ errors: errors.array() });
        }
  
    
        const query = util.promisify(conn.query).bind(conn); 
        const user = await query("select * from users where email = ?", [
          req.body.email,
        ]);
        if (user.length == 0) {
          res.status(404).json({
            errors: [
              {
                msg: "email or password not found !",
              },
            ],
          });
        }
  
      
        const checkPassword = await bcrypt.compare(
          req.body.password,
          user[0].password
        );
        if (checkPassword) {

          await query("UPDATE users SET status = 'active' WHERE id = ?", [user[0].id]);
          const token = jwt.sign({ email: user[0].email }, process.env.JWT_SECRET, { expiresIn: '7h' }); 
          delete user[0].password;
          res.status(200).json(user[0]);
        } else {
          res.status(404).json({
            errors: [
              {
                msg: "email or password not found !",
              },
            ],
          });
        }
      } catch (err) {
        res.status(500).json({ err: err });
      }
    }
  );

  router.get("/showprofile", authorized, async (req, res) => { 
    try { 
      const query = util.promisify(conn.query).bind(conn); 
      const profile = await query("SELECT id, name, email, phone FROM users WHERE id = ?", [res.locals.user.id]); 
       
      if (!profile[0]) { 
        return res.status(404).json({ msg: "User profile not found" }); 
      } 
   
      const decryptedPhone = decrypt(profile[0].phone); // Decrypt the phone number 
      profile[0].phone = decryptedPhone; 
   
      res.status(200).json(profile); 
    } catch (err) { 
      console.error(err); 
      res.status(500).json({ msg: "Server Error" }); 
    } 
  });

module.exports = router;