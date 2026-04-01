const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const EmployeeSchema = new mongoose.Schema({
    name: {type: String, required: true },
    email: {type: String, required: true, unique: true },
    phone: {type: String, required: true },
    password: {type: String, required: true},
    role: {type: String, default: "employee"}
})

EmployeeSchema.methods.comparePassword = async function (password){
    return await bcrypt.compare(password, this.password)
}



module.exports = mongoose.model("Employee", EmployeeSchema);

module.exports.saveEmployee = function(model, data){
    model.save(data)
}