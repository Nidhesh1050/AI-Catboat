//const mysql = require('mysql2');
const mongoose = require('mongoose');

const connectDB = async () => {
  
    await mongoose.connect('mongodb+srv://nidheshnigam1050_db_user:iGjgtnaMkvN4qnBt@cluster0.phphyjm.mongodb.net/aichatboat?retryWrites=true&w=majority')
    .then(()=>{
        console.log("Database connected sucessfully!");
    })
    .catch((error)=>{
        console.error("Connection failed:",error)
    })
       
};

module.exports = {mongoose, connectDB};




// connection create
// const connection = mysql.createConnection({
//   host: 'localhost',
//   user: 'root',
//   password: '',
//   database: 'merilife_prod'
// });

// const connectDB = () => {
//   connection.connect((err) => {
//     if (err) {
//       console.error('Connection failed:', err.message);
//       return;
//     }
//     console.log('Connected to MySQL database');
//   });
// };

// module.exports = { connection, connectDB };