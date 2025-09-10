const express = require('express');
const app = express();
const { connectDB } = require('./config/db');
const User = require('./models/user');
const Post = require('./models/post');
const cookieParser = require('cookie-parser');
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken');
const user = require('./models/user');
require('dotenv').config();


//middleware
app.set('view engine','ejs');
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())





app.get('/', (req, res) => {
  res.render('index');
});

app.get('/login', (req, res) => {
  res.render('login');
});
app.get('/profile', isLoggedIn,async(req, res) => {
    let user=await User.findOne({email:req.user.email}).populate('posts')
    
   res.render('profile',{user});
});

app.get('/like/:id', isLoggedIn,async(req, res) => {
    let post=await Post.findOne({_id:req.params.id}).populate('user')

    if(post.likes.indexOf(req.user.userid)===-1){
        post.likes.push(req,user.userid)

    }else{
        post.likes.splice(post.likes.indexOf(req.user.userid),1)
    }
    
await post.save()
   res.redirect('/profile');
});

app.post('/post', isLoggedIn,async(req, res) => {
    let user=await User.findOne({email:req.user.email})
    let {content}=req.body
  let post= await Post.create({
    user:user._id,
    content
   })
   user.posts.push(post._id)
   await user.save()
   res.redirect('/profile')
});

app.post('/register', async (req, res) => {
  let { username, name, age, email, password } = req.body;
  let user=await User.findOne({email})
  if(user) return res.status(500).send("User already exists")
    bcrypt.genSalt(10,(err,salt)=>{
       bcrypt.hash(password,salt,async (err,hash)=>{
      let user=await User.create({
        username,
        name,
        age,
        email,
        password:hash

       })
      let token=jwt.sign({email:email,userid:user._id},'secretkey')
        res.cookie('token',token)
        res.send('registered')
     })
   })
});


app.post('/login', async (req, res) => {
  let {email, password } = req.body;
  let user=await User.findOne({email})
  if(!user) return res.status(500).send("User already exists")

    bcrypt.compare(password,user.password,(err,result)=>{
        if(result) {
     let token=jwt.sign({email:email,userid:user._id},'secretkey')
     res.cookie('token',token)
       res.redirect('/profile')
      }else {res.redirect('/login')}
    })
    
});

app.get('/logout', (req, res) => {
res.cookie("token","")
res.redirect('/login')
});

function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect('/login')
    else{
     let data= jwt.verify(req.cookies.token,'secretkey')
     req.user=data
    next()  
}
        
}

const PORT = process.env.PORT || 3000;
const url=process.env.MONGO_URI;

connectDB(url).then(()=>{
   app.listen(PORT, () => {
  console.log(`Server started running...`);
});
}).catch((error)=>{
    console.error("Failed:", error);
})


