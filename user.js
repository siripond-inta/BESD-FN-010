const express = require('express')
const router = express.Router()
const connection = require('./mySql')
const bcrypt = require('bcrypt');

const getAge = (dateOfBirth) => {
    if (!dateOfBirth) return 0;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};

router.get('/', (req, res) => {
    const sqlString = 'SELECT userEmail, userFirstName, userLastName, userTel, dateOfBirth FROM user'
    connection.query(sqlString, (err, result) => {
        if (!err) {
            res.status(200).json(result)
        } else {
            res.status(500).json({ msg: err })
        }
    })
})

router.post('/', async (req, res) => {
    const dataBody = req.body;

    if (!dataBody.userEmail || !dataBody.userPassword) {
        return res.status(400).json({ msg: 'ตรวจพบฟิลด์ที่ขาดหายไป' });
    }
    try {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(dataBody.userPassword, saltRounds);

        const sqlText = 'INSERT INTO `user`(`userEmail`, `userPassword`, `userFirstName`, `userLastName`, `userTel`, `dateOfBirth`) VALUES (?,?,?,?,?,?)';
        connection.query(sqlText, [dataBody.userEmail, hashedPassword, dataBody.userFirstName, dataBody.userLastName, dataBody.userTel, dataBody.dateOfBirth], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ msg: 'อีเมลนี้มีอยู่ในระบบแล้ว' });
                }
                return res.status(500).json({ msg: err.message });
            }
            res.status(201).json({ msg: 'Created' });
        });
    } catch (error) {
        return res.status(500).json({ msg: 'เกิดข้อผิดพลาดในการเข้ารหัสผ่าน' });
    }
})


module.exports = router