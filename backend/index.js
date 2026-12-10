const port = 4000;
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const fs = require("fs");
const { error, log } = require("console");
const { type } = require("os");

app.use(express.json());
app.use(cors());

//Database Connection With MongoDB
mongoose.connect("mongodb+srv://wstaal18:wgZZ4MQfc4qYhVwJ@cluster0.ceuuc.mongodb.net/e-commerce");

//API Creation
app.get("/", (req,res)=>{
    res.send("Express App is Running")
})

// Image Storage Engine
const storage = multer.diskStorage({
    destination: './upload/images',
    filename:(req,file,cb)=>{
        return cb(null,`${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`)
    }
})


const upload = multer({storage:storage})


//Creating Upload Endpoint for images
app.use('/images',express.static('upload/images'))

app.post("/upload",upload.single('product'),(req,res)=>{
    res.json({
        success:1,
        image_url:`http://localhost:${port}/images/${req.file.filename}`
    })
})


//Schema for creating products
const Product = mongoose.model("Product", {
    id: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    tags: {
        type: String,
        required: false,
    },
    product_category:{
        type: String, 
        required: false,
    },
    new_price: {
      type: Number,
      required: true,
    },
    old_price: {
      type: Number,
      required: true,
    },
    brief_description: { // New field
      type: String,
      required: false,
    },
    full_description: { // New field
        type: String,
        required: false,
      },
    date: {
      type: Date,
      default: Date.now,
    },
    available: {
      type: Boolean,
      default: true,
    },
  });
  

//Creating API for Adding Products
app.post('/addproduct', async (req, res) => {
    let products = await Product.find({});
    let id = products.length > 0 ? products.slice(-1)[0].id + 1 : 1;
  
    const product = new Product({
      id: id,
      name: req.body.name,
      image: req.body.image,
      category: req.body.category,
      tags: req.body.tags,
      product_category: req.body.product_category,
      new_price: req.body.new_price,
      old_price: req.body.old_price,
      brief_description: req.body.brief_description,
      full_description: req.body.full_description, // Save full description
    });
  
    console.log(product);
    await product.save();
    console.log('Saved');
    res.json({
      success: true,
      name: req.body.name,
    });
  });
  app.post('/addproduct', async (req, res) => {
    let products = await Product.find({});
    let id = products.length > 0 ? products.slice(-1)[0].id + 1 : 1;
  
    const product = new Product({
      id: id,
      name: req.body.name,
      image: req.body.image,
      category: req.body.category,
      new_price: req.body.new_price,
      old_price: req.body.old_price,
      brief_description: req.body.brief_description,
      full_description: req.body.full_description, // Save full description
    });
  
    console.log(product);
    await product.save();
    console.log('Saved');
    res.json({
      success: true,
      name: req.body.name,
    });
  });
    
  

//Creating API for deleting Products
app.post('/removeproduct', async(req,res)=>{
    await Product.findOneAndDelete({id:req.body.id});
    console.log("Removed");
    res.json({
        success:true,
        name:req.body.name
    })
})


//Creating API for getting all products
app.get('/allproducts', async (req,res)=>{
    let products = await Product.find({});
    console.log("All Products Fetched");
    res.send(products);
})

//Schema Creating for User Model

const Users = mongoose.model('Users',{
    name:{
        type:String,
    },
    email:{
        type:String,
        unique:true,
    },
    password:{
        type:String
    },
    cartData:{
        type:Object,
    },
    date:{
        type:Date,
        default:Date.now,
    }
})

//Creating Endpoint for registering the user
app.post('/signup',async (req,res)=>{
    
    let check = await Users.findOne({email:req.body.email});
    if (check){
        return res.status(400).json({success:false, errors:"existing user found with same email address"})
    }
    let cart = {};
    for (let i = 0; i < 300; i++) {
        cart[i]=0;
    }
    const user = new Users({
        name:req.body.username,
        email:req.body.email,
        password:req.body.password,
        cartData:cart,
    })

    await user.save();

    const data = {
        user:{
            id:user.id
        }
    }

    const token = jwt.sign(data, 'secret_ecom')
    res.json({success:true,token})
})


//Creating Endpoint for User Login
app.post('/login', async (req,res)=>{
    let user = await Users.findOne({email:req.body.email});
    if (user){
        const passCompare = req.body.password === user.password;
        if (passCompare){
            const data = {
                user:{
                    id:user.id
                }
            }
            const token = jwt.sign(data,'secret_ecom');
            res.json({success:true, token});
        }
        else{
            res.json({success:false,errors:"Wrong Password"});
        }
    }
    else{
        res.json({success:false, errors:"Wrong Email Id"})
    }
})


//Creating Endpoint for NewCollection Data
app.get('/newcollection', async (req,res)=>{
    let products = await Product.find({});
    let newcollection = products.slice(1).slice(-8);
    console.log("NewCollection Fetched");
    res.send(newcollection);
})

//creating endpoint for popular in women section
app.get('/popularinwomen', async (req,res)=>{
    let products = await Product.find({category:"womens"});
    let popular_in_women = products.slice(0,4);
    console.log("Popular in women fetched");
    res.send(popular_in_women);

})

//Creating Middleware to fetch user
    const fetchUser = async (req,res,next)=>{
        const token = req.header('auth-token');
        if(!token) {
            res.status(401).send({errors:"Please authenticate using valid token"})
        }

        else{
            try{
                const data = jwt.verify(token,'secret_ecom');
                req.user = data.user;
                next();
            } catch(error) {
                res.status(401).send({errors:"Please authenticate using a valid token"})
            }
        }
    }

//Creating endpoint for adding products in cartdata
app.post('/addtocart',fetchUser,async (req,res)=>{
    console.log("added",req.body.itemId);
    let userData = await Users.findOne({_id:req.user.id});
    userData.cartData[req.body.itemId] += 1;
    await Users.findOneAndUpdate({_id:req.user.id},{cartData:userData.cartData});
    res.send("Added")
})

//creating endpoint to remove product from cartdata
app.post('/removefromcart',fetchUser,async (req,res)=>{
    console.log("removed",req.body.itemId);
    let userData = await Users.findOne({_id:req.user.id});
    if(userData.cartData[req.body.itemId]>0)
    userData.cartData[req.body.itemId] -= 1;
    await Users.findOneAndUpdate({_id:req.user.id},{cartData:userData.cartData});
    res.send("Removed")
})

//creating endpoint to get cart =data
app.post('/getcart',fetchUser, async (req,res)=>{
    console.log("GetCard");
    let userData = await Users.findOne({_id:req.user.id});
    res.json(userData.cartData);
})

app.listen(port, (error)=>{
    if(!error){
        console.log("Server Running on Port: "+port)
    }
    else{
        console.log("Error : "+error)
    }
})

// Schema for Newsletter Emails
const Newsletter = mongoose.model("Newsletter", {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  });
  
  const nodemailer = require("nodemailer");

  // Nodemailer transporter configuration
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "staaldigital@gmail.com",
        pass: "todt lety vlik cyun", // Replace with the App Password
    },
});


  

  // Function to send an automated email
const sendThankYouEmail = (recipient) => {
    const mailOptions = {
      from: "staaldigital@gmail.com", // Sender email
      to: recipient, // Recipient's email
      subject: "Thank You for Subscribing to Staal Digital!",
      text: "Thanks for subscribing to our newsletter! We hope to share some exciting deals with you soon.",
    };
  
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Error sending email: ", error);
      } else {
        console.log("Email sent: ", info.response);
      }
    });
  };
  
  // Endpoint for subscribing to the newsletter
app.post('/newsletter', async (req, res) => {
    const { email } = req.body;
  
    if (!email) {
      return res.status(400).json({ success: false, errors: "Email is required." });
    }
  
    try {
      const existingEmail = await Newsletter.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ success: false, errors: "This email is already subscribed." });
      }
  
      const newsletterEntry = new Newsletter({ email });
      await newsletterEntry.save();
  
      // Send thank-you email
      sendThankYouEmail(email);
  
      res.json({ success: true, message: "Subscribed successfully!" });
    } catch (error) {
      console.error("Error saving newsletter email:", error);
      res.status(500).json({ success: false, errors: "Internal server error." });
    }
  });

  // Endpoint for getting all emails
app.get('/allemails', async (req, res) => {
    try {
        let emails = await Newsletter.find({});
        console.log("All Emails Fetched");
        res.send(emails);s
    } catch (error) {
        console.error("Error fetching emails: ", error);
        res.status(500).send({ success: false, message: 'Error fetching emails' });
    }
});

// Endpoint to remove email
app.post('/removeemail', async (req, res) => {
    try {
      await Newsletter.findByIdAndDelete(req.body.emailId);
      console.log("Email Removed");
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing email:", error);
      res.status(500).send({ success: false, message: 'Error removing email' });
    }
  });

  app.get('/allusers', async (req, res) => {
    try {
        const users = await Users.find({});
        console.log("All Users Fetched");
        res.json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).send({ success: false, message: 'Error fetching users' });
    }
});

app.post('/removeuser', async (req, res) => {
  try {
      await Users.findByIdAndDelete(req.body.userId);
      console.log("User Removed");
      res.json({ success: true });
  } catch (error) {
      console.error("Error removing user:", error);
      res.status(500).send({ success: false, message: 'Error removing user' });
  }
});

app.get('/userdata', fetchUser, async (req, res) => {
  try {
    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, errors: 'User not found' });
    }
    res.json({ success: true, name: user.name });
  } catch (error) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ success: false, errors: 'Internal server error' });
  }
});
  