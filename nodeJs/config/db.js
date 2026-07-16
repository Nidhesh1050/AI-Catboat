//const mysql = require('mysql2');
const mongoose = require('mongoose');

const connectDB = async () => {
  
    await mongoose.connect('mongodb://127.0.0.1:27017/test16')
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